/**
 * @see https://bun.sh/docs/test
 * @see https://elysiajs.com/patterns/unit-test.html
 * @see https://github.com/panva/jose/blob/main/docs/jwt/sign/classes/SignJWT.md
 */
import { afterAll, beforeAll, expect, test } from "bun:test";
import { migrate } from "drizzle-orm/bun-sql/migrator";
import { exportJWK, generateKeyPair, SignJWT } from "jose";

const ORIGIN = "https://skarb.test";
const ISSUER = "https://auth.test/api/auth";

const { publicKey, privateKey } = await generateKeyPair("EdDSA");

/** Auth API that knows one session and one public key. */
const authServer = Bun.serve({
  port: 0,
  routes: {
    "/api/auth/jwks": async () =>
      Response.json({
        keys: [{ ...(await exportJWK(publicKey)), kid: "k", alg: "EdDSA" }],
      }),
    "/api/auth/get-session": (request) => {
      const user = request.headers.get("cookie")?.match(/session=(\w+)/)?.[1];
      return Response.json(
        user ? { user: { id: user, name: "Ann", email: "a@a.test" } } : null,
      );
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
process.env.AUTH_ISSUER = ISSUER;
process.env.PUBLIC_URL = ORIGIN;

const { app } = await import("../src/app");
const { db } = await import("../src/db/client");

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
function signToken(audience: string, typ = "at+jwt") {
  return new SignJWT({ azp: "skarb-desktop" })
    .setProtectedHeader({ alg: "EdDSA", kid: "k", typ })
    .setSubject("tokenuser")
    .setIssuer(ISSUER)
    .setAudience(audience)
    .setExpirationTime("5m")
    .sign(privateKey);
}

beforeAll(() => migrate(db, { migrationsFolder: "drizzle" }));
afterAll(() => authServer.stop(true));

test("rejects requests without a user", async () => {
  expect((await call("", "GET", "/items", undefined, {})).status).toBe(401);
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
  expect(await send("garbage")).toBe(401);
});

test("rejects a cookie on a change from another origin", async () => {
  const headers = { cookie: "session=a", origin: "https://other.test" };
  expect((await call("a", "POST", "/vault", vault(), headers)).status).toBe(
    401,
  );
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
  expect((await call(user, "GET", "/vault")).body.vault).toEqual(vault("b"));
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

test("deletes a vault with its entries", async () => {
  const user = `d${Date.now()}`;
  await call(user, "POST", "/vault", vault());
  const path = `/items/${crypto.randomUUID()}`;
  await call(user, "PUT", path, { data: DATA, revision: 0 });
  expect((await call(user, "DELETE", "/vault")).status).toBe(204);
  await call(user, "POST", "/vault", vault());
  expect((await call(user, "GET", "/items")).body.items).toHaveLength(0);
});

test("returns the user and passes on the cookies of the sign-out", async () => {
  const me = await call("a", "GET", "/me");
  expect(me.body).toEqual({ name: "Ann", email: "a@a.test" });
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
