/**
 * @see https://better-auth.com/docs/authentication/email-password#sign-out
 * @see https://better-auth.com/docs/concepts/users-accounts#update-user
 * @see https://elysiajs.com/essential/handler.html
 */
import { Elysia, t } from "elysia";
import { env } from "../env";
import { userPlugin } from "../user";

/**
 * Sends a request of the user to the auth API.
 *
 * - passes the cookies of the user and the address of this website
 * - throws an error if the API answers with an error
 * - returns an empty answer with the cookies from the API
 */
async function forward(
  request: Request,
  path: string,
  body: unknown,
): Promise<Response> {
  const response = await fetch(new URL(path, env.authApiUrl), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      cookie: request.headers.get("cookie") ?? "",
      origin: env.publicUrl,
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`Auth API answered with status ${response.status}`);
  }
  const headers = new Headers();
  for (const cookie of response.headers.getSetCookie()) {
    headers.append("set-cookie", cookie);
  }
  return new Response(null, { status: 204, headers });
}

/** Routes of the signed-in user. */
export const accountRoutes = new Elysia()
  .use(userPlugin)
  .get("/me", ({ user }) => user, { signedIn: true })
  .put(
    "/me/language",
    ({ request, body }) => forward(request, "/api/auth/update-user", body),
    {
      signedIn: true,
      body: t.Object({ language: t.UnionEnum(["en", "be", "ru"]) }),
    },
  )
  .post(
    "/sign-out",
    ({ request }) => forward(request, "/api/auth/sign-out", {}),
    { signedIn: true },
  );
