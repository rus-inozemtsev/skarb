/**
 * @see https://bun.sh/docs/test
 * @see https://elysiajs.com/patterns/unit-test.html
 * @see https://github.com/panva/jose/blob/main/docs/jwt/sign/classes/SignJWT.md
 */
import { afterAll, beforeAll, expect, spyOn, test } from "bun:test";
import { AwsClient } from "aws4fetch";
import { eq, sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/bun-sql/migrator";
import { exportJWK, generateKeyPair, SignJWT } from "jose";

const ORIGIN = "https://skarb.test";
const ISSUER = "https://auth.test/api/auth";

/** Second accepted issuer. */
const OTHER_ISSUER = "https://account.test/api/auth";

const { publicKey, privateKey } = await generateKeyPair("EdDSA");

/** Languages that the users chose in the auth API. */
const languages = new Map<string, string>();

/** Returns the user of a session. */
function findUser(request: Request): string | undefined {
  return request.headers.get("cookie")?.match(/session=(\w+)/)?.[1];
}

/** Auth API that knows one session and one public key. */
const authServer = Bun.serve({
  port: 0,
  routes: {
    "/api/auth/jwks": async () =>
      Response.json({
        keys: [{ ...(await exportJWK(publicKey)), kid: "k", alg: "EdDSA" }],
      }),
    "/api/auth/get-session": (request) => {
      const id = findUser(request);
      const language = id && languages.get(id);
      return Response.json(
        id ? { user: { id, name: "Ann", email: "a@a.test", language } } : null,
      );
    },
    "/api/auth/update-user": async (request) => {
      const { language } = await request.json();
      languages.set(findUser(request) ?? "", language);
      return Response.json({ status: true });
    },
    "/api/auth/sign-out": (request) =>
      new Response("{}", {
        status: request.headers.get("origin") === ORIGIN ? 200 : 403,
        headers: [
          ["set-cookie", "session=; Max-Age=0"],
          ["set-cookie", "data=; Max-Age=0"],
        ],
      }),
  },
});

process.env.AUTH_API_URL = authServer.url.href;
process.env.AUTH_ISSUER = `${ISSUER}, ${OTHER_ISSUER}`;
process.env.PUBLIC_URL = ORIGIN;
process.env.HINT_SECRET = "test";

const { app } = await import("../src/app");
const { db } = await import("../src/db/client");
const { vaults } = await import("../src/db/schema");
const { decryptHint } = await import("../src/hint");
const { createBucket, deleteObjects, fileKey, getObject } =
  await import("../src/storage");

/** Sends a request to the application on behalf of a user of the website. */
async function call(
  user: string,
  method: string,
  path: string,
  body?: unknown,
  headers: Record<string, string> = {
    cookie: `session=${user}`,
    origin: ORIGIN,
  },
) {
  const response = await app.handle(
    new Request(`${ORIGIN}/api${path}`, {
      method,
      headers: { "content-type": "application/json", ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  );
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
}

/** Encoded text that stands for encrypted data. */
const DATA = "A".repeat(64);

/** Builds the data of a vault. */
function vault(letter = "a") {
  return {
    scheme: 1,
    salt: `${letter.repeat(22)}==`,
    wrappedKey: letter.repeat(80),
  };
}

/** Signs an access token. */
function signToken(audience: string, typ = "at+jwt", issuer = ISSUER) {
  return new SignJWT({ azp: "skarb-desktop" })
    .setProtectedHeader({ alg: "EdDSA", kid: "k", typ })
    .setSubject("tokenuser")
    .setIssuer(issuer)
    .setAudience(audience)
    .setExpirationTime("5m")
    .sign(privateKey);
}

beforeAll(async () => {
  await migrate(db, { migrationsFolder: "drizzle" });
  await createBucket();
});
afterAll(() => authServer.stop(true));

test("rejects requests without a user", async () => {
  expect((await call("", "GET", "/items", undefined, {})).status).toBe(401);
});

test("answers HEAD requests like GET requests without a body", async () => {
  expect(await call("head", "HEAD", "/items")).toEqual({
    status: 200,
    body: null,
  });
  expect((await call("", "HEAD", "/items", undefined, {})).status).toBe(401);
});

test("accepts only access tokens issued for this service", async () => {
  const send = async (token: string) =>
    (
      await call("", "GET", "/items", undefined, {
        authorization: `Bearer ${token}`,
      })
    ).status;
  expect(await send(await signToken(ORIGIN))).toBe(200);
  expect(await send(await signToken("https://other.test"))).toBe(401);
  expect(await send(await signToken(ORIGIN, "JWT"))).toBe(401);
  expect(await send(await signToken(ORIGIN, "at+jwt", OTHER_ISSUER))).toBe(200);
  expect(
    await send(
      await signToken(ORIGIN, "at+jwt", "https://other.test/api/auth"),
    ),
  ).toBe(401);
  expect(await send("garbage")).toBe(401);
});

test("rejects a cookie on a change from another origin", async () => {
  const headers = { cookie: "session=a", origin: "https://other.test" };
  expect((await call("a", "POST", "/vault", vault(), headers)).status).toBe(
    401,
  );
});

test("returns the account and saves its language", async () => {
  const account = { id: "lang", name: "Ann", email: "a@a.test" };
  expect((await call("lang", "GET", "/me")).body).toEqual({
    ...account,
    language: null,
  });
  const change = (language: string) =>
    call("lang", "PUT", "/me/language", { language });
  expect((await change("be")).status).toBe(204);
  expect((await change("xx")).status).toBe(422);
  expect((await call("lang", "PUT", "/me/language", {})).status).toBe(422);
  expect((await call("lang", "GET", "/me")).body).toEqual({
    ...account,
    language: "be",
  });
});

test("creates one vault and replaces its key only from the known state", async () => {
  const user = `v${Date.now()}`;
  expect((await call(user, "GET", "/vault")).body).toEqual({ vault: null });
  const first = vault("a");
  expect((await call(user, "POST", "/vault", first)).status).toBe(201);
  expect((await call(user, "POST", "/vault", vault("b"))).status).toBe(409);
  const next = { ...vault("b"), previousKey: first.wrappedKey };
  expect((await call(user, "PUT", "/vault", next)).status).toBe(200);
  expect((await call(user, "PUT", "/vault", next)).status).toBe(409);
  expect((await call(user, "GET", "/vault")).body.vault).toEqual({
    ...vault("b"),
    hint: null,
  });
});

test("accepts only encoded data of a vault that exists", async () => {
  const user = `n${Date.now()}`;
  const path = `/items/${crypto.randomUUID()}`;
  const item = { data: DATA, revision: 0 };
  expect((await call(user, "PUT", path, item)).status).toBe(404);
  await call(user, "POST", "/vault", vault());
  const plain = { data: '{"password":"secret","name":"Example site"}' };
  expect((await call(user, "PUT", path, { ...item, ...plain })).status).toBe(
    422,
  );
});

test("keeps the revisions of entries and separates the users", async () => {
  const user = `i${Date.now()}`;
  const other = `o${Date.now()}`;
  await call(user, "POST", "/vault", vault());
  await call(other, "POST", "/vault", vault());
  const path = `/items/${crypto.randomUUID()}`;
  const put = async (name: string, revision: number) =>
    (await call(name, "PUT", path, { data: DATA, revision })).status;
  expect(await put(user, 0)).toBe(201);
  expect(await put(user, 0)).toBe(409);
  expect(await put(user, 1)).toBe(200);
  expect(await put(user, 1)).toBe(409);
  expect(await put(other, 2)).toBe(409);
  expect((await call(other, "GET", "/items")).body.items).toHaveLength(0);
  expect((await call(other, "DELETE", path)).status).toBe(404);
  expect((await call(user, "GET", "/items")).body.items[0].revision).toBe(2);
  expect((await call(user, "DELETE", `${path}?revision=1`)).status).toBe(409);
  expect((await call(user, "DELETE", `${path}?revision=2`)).status).toBe(204);
  expect((await call(user, "DELETE", `${path}?revision=2`)).status).toBe(404);
  expect(await put(user, 0)).toBe(201);
  expect((await call(user, "DELETE", path)).status).toBe(204);
});

/** Sends a request about a file with binary contents. */
function callFile(
  user: string,
  method: string,
  path: string,
  body?: Uint8Array<ArrayBuffer>,
  info = DATA,
) {
  return app.handle(
    new Request(`${ORIGIN}/api/files/${path}`, {
      method,
      headers: {
        cookie: `session=${user}`,
        origin: ORIGIN,
        "x-file-info": info,
      },
      body,
    }),
  );
}

test("keeps files with their entry and deletes them from the storage", async () => {
  const user = `f${Date.now()}`;
  const other = `g${Date.now()}`;
  await call(user, "POST", "/vault", vault());
  await call(other, "POST", "/vault", vault());
  const item = crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(5000));
  const [first, second, third] = Array.from({ length: 3 }, () =>
    crypto.randomUUID(),
  );
  const upload = async (id: string, name = user, info = DATA) =>
    (await callFile(name, "PUT", `${id}?item=${item}`, bytes, info)).status;
  expect(await upload(first)).toBe(404);
  await call(user, "PUT", `/items/${item}`, { data: DATA, revision: 0 });
  expect(await upload(first, user, "plain name.pem")).toBe(422);
  expect(await upload(first)).toBe(201);
  expect(await upload(first)).toBe(200);
  expect(await upload(first, user, "B".repeat(64))).toBe(409);
  expect(await upload(second)).toBe(201);
  expect(await upload(third)).toBe(201);
  expect(await upload(first, other)).toBe(404);
  const large = new Uint8Array(10 * 1024 * 1024 + 29);
  const rejected = `${crypto.randomUUID()}?item=${item}`;
  expect((await callFile(user, "PUT", rejected, large)).status).toBe(413);
  const accepted = `${crypto.randomUUID()}?item=${item}`;
  const answer = await callFile(user, "PUT", accepted, large.subarray(1));
  expect(answer.status).toBe(201);
  expect((await call(user, "GET", "/files")).body.files).toHaveLength(4);
  expect((await call(other, "GET", "/files")).body.files).toHaveLength(0);

  const loaded = await callFile(user, "GET", first);
  expect(new Uint8Array(await loaded.arrayBuffer())).toEqual(bytes);
  expect((await callFile(other, "GET", first)).status).toBe(404);
  expect((await callFile(other, "DELETE", first)).status).toBe(404);
  expect((await callFile(user, "DELETE", first)).status).toBe(204);
  expect((await callFile(user, "DELETE", first)).status).toBe(404);
  await expect(getObject(fileKey(user, first))).rejects.toThrow("404");

  await getObject(fileKey(user, second));
  await call(user, "DELETE", `/items/${item}`);
  expect((await call(user, "GET", "/files")).body.files).toHaveLength(0);
  await expect(getObject(fileKey(user, second))).rejects.toThrow("404");

  await call(user, "PUT", `/items/${item}`, { data: DATA, revision: 0 });
  expect(await upload(third)).toBe(201);
  await call(user, "DELETE", "/vault");
  await expect(getObject(fileKey(user, third))).rejects.toThrow("404");
});

test("limits the total size of the files", async () => {
  const user = `q${Date.now()}`;
  await call(user, "POST", "/vault", vault());
  const item = crypto.randomUUID();
  await call(user, "PUT", `/items/${item}`, { data: DATA, revision: 0 });
  const large = new Uint8Array(10 * 1024 * 1024);
  const statuses: number[] = [];
  for (let index = 0; index < 21; index++) {
    const path = `${crypto.randomUUID()}?item=${item}`;
    statuses.push((await callFile(user, "PUT", path, large)).status);
  }
  expect(statuses.filter((status) => status === 201)).toHaveLength(20);
  expect(statuses.at(-1)).toBe(409);
  await call(user, "DELETE", "/vault");
}, 60_000);

test("deletes a vault with its entries", async () => {
  const user = `d${Date.now()}`;
  await call(user, "POST", "/vault", vault());
  const path = `/items/${crypto.randomUUID()}`;
  await call(user, "PUT", path, { data: DATA, revision: 0 });
  expect((await call(user, "DELETE", "/vault")).status).toBe(204);
  await call(user, "POST", "/vault", vault());
  expect((await call(user, "GET", "/items")).body.items).toHaveLength(0);
});

test("passes on the cookies of the sign-out", async () => {
  const response = await app.handle(
    new Request(`${ORIGIN}/api/sign-out`, {
      method: "POST",
      headers: { cookie: "session=a", origin: ORIGIN },
    }),
  );
  expect(response.status).toBe(204);
  expect(response.headers.getSetCookie()).toHaveLength(2);
  const foreign = await call("a", "POST", "/sign-out", undefined, {
    cookie: "session=a",
    origin: "https://other.test",
  });
  expect(foreign.status).toBe(401);
});

test("returns the hint of the master password only to its user and encrypts it in the database", async () => {
  const user = `h${Date.now()}`;
  const hint = "Першы кот";
  await call(user, "POST", "/vault", { ...vault("a"), hint });
  expect((await call(user, "GET", "/vault")).body.vault.hint).toBe(hint);
  expect((await call(`${user}x`, "GET", "/vault")).body.vault).toBeNull();
  const [row] = await db
    .select({ hint: vaults.hint })
    .from(vaults)
    .where(eq(vaults.userId, user));
  expect(row.hint).not.toContain(hint);
  expect(await decryptHint(user, row.hint ?? "")).toBe(hint);
  expect(await decryptHint("other", row.hint ?? "")).toBeNull();
  const next = { ...vault("b"), previousKey: vault("a").wrappedKey };
  await call(user, "PUT", "/vault", next);
  expect((await call(user, "GET", "/vault")).body.vault.hint).toBeNull();
  const long = { ...vault("a"), hint: "x".repeat(201) };
  expect((await call(`${user}y`, "POST", "/vault", long)).status).toBe(422);
});

test("replaces the key only with encoded data and the previous key", async () => {
  const user = `p${Date.now()}`;
  const current = vault("a");
  await call(user, "POST", "/vault", current);
  const next = { ...vault("b"), previousKey: current.wrappedKey };
  const { previousKey: _, ...withoutPrevious } = next;
  const { salt: __, ...withoutSalt } = next;
  const rejected = [
    {},
    { previousKey: current.wrappedKey },
    withoutPrevious,
    withoutSalt,
    { ...next, previousKey: null },
    { ...next, wrappedKey: '{"password":"secret","name":"Example site"}' },
    { ...next, salt: "short" },
    { ...next, scheme: 0 },
    { ...next, hint: "x".repeat(201) },
  ];
  for (const body of rejected) {
    expect((await call(user, "PUT", "/vault", body)).status).toBe(422);
  }
  expect((await call(user, "GET", "/vault")).body.vault).toEqual({
    ...current,
    hint: null,
  });
  const unknown = { ...next, userId: "other", createdAt: "2000-01-01" };
  expect((await call(user, "PUT", "/vault", unknown)).status).toBe(200);
  expect((await call(user, "GET", "/vault")).body.vault).toEqual({
    ...vault("b"),
    hint: null,
  });
});

test("answers with a code to a request that it cannot read", async () => {
  const user = `r${Date.now()}`;
  const send = async (type: string, body: string) => {
    const response = await app.handle(
      new Request(`${ORIGIN}/api/vault`, {
        method: "POST",
        headers: {
          cookie: `session=${user}`,
          origin: ORIGIN,
          "content-type": type,
        },
        body,
      }),
    );
    return { status: response.status, body: await response.json() };
  };
  const invalid = { status: 422, body: { error: "invalid_request" } };
  expect(await send("application/json", "{")).toEqual(invalid);
  expect(await send("image/png", "x")).toEqual(invalid);
  expect(await call(user, "GET", "/unknown")).toEqual({
    status: 404,
    body: { error: "not_found" },
  });
});

/** Runs an action and returns the text that it writes to the error log. */
async function readLog(action: () => unknown): Promise<string> {
  const log = spyOn(console, "error").mockImplementation(() => {});
  try {
    await action();
    return Bun.inspect(log.mock.calls);
  } finally {
    log.mockRestore();
  }
}

test("keeps the vault out of the log when a query fails", async () => {
  const user = `l${Date.now()}`;
  const secret = vault("s");
  try {
    await db.execute(
      sql`alter table vaults add constraint broken check (scheme < 0) not valid`,
    );
    const text = await readLog(async () => {
      expect(await call(user, "POST", "/vault", secret)).toEqual({
        status: 500,
        body: { error: "internal" },
      });
    });
    expect(text).toContain("23514");
    expect(text).toContain("broken");
    for (const value of [user, secret.salt, secret.wrappedKey]) {
      expect(text).not.toContain(value);
    }
  } finally {
    await db.execute(sql`alter table vaults drop constraint if exists broken`);
  }
});

test("keeps the vault out of the log when a transaction is not saved", async () => {
  const user = `m${Date.now()}`;
  const item = `/items/${crypto.randomUUID()}`;
  await call(user, "POST", "/vault", vault());
  try {
    await db.execute(sql`
      create function reject() returns trigger language plpgsql as $$
      begin raise exception '%', new.data using detail = new.data; end $$`);
    await db.execute(sql`
      create constraint trigger broken after insert on items
      deferrable initially deferred for each row execute function reject()`);
    const text = await readLog(async () => {
      const body = { data: DATA, revision: 0 };
      expect((await call(user, "PUT", item, body)).status).toBe(500);
    });
    expect(text).toContain("P0001");
    expect(text).not.toContain(DATA);
  } finally {
    await db.execute(sql`drop trigger if exists broken on items`);
    await db.execute(sql`drop function if exists reject`);
  }
});

test("keeps the user out of the log when the storage does not answer", async () => {
  const user = `s${Date.now()}`;
  const file = crypto.randomUUID();
  const fetchMock = spyOn(AwsClient.prototype, "fetch").mockImplementation(
    async (input) => {
      throw Object.assign(new Error("closed"), {
        code: "ECONNRESET",
        path: String(input),
      });
    },
  );
  try {
    const text = await readLog(async () => {
      const path = `${file}?item=${crypto.randomUUID()}`;
      const bytes = new Uint8Array(100);
      expect((await callFile(user, "PUT", path, bytes)).status).toBe(500);
      await deleteObjects([fileKey(user, file)]);
    });
    expect(text.match(/ECONNRESET/g)?.length).toBeGreaterThanOrEqual(2);
    expect(text).not.toContain(user);
    expect(text).not.toContain(file);
  } finally {
    fetchMock.mockRestore();
  }
});
