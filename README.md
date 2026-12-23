# skarb

Password manager that encrypts everything on the client, available at <https://skarb.plotno.by>.

## Services

| Service     | Folder | Purpose                                                                  | Knows only                                                  |
| ----------- | ------ | ------------------------------------------------------------------------ | ----------------------------------------------------------- |
| `skarb-web` | `web`  | Next.js pages. Forwards `/api/*` to the API                              | `SKARB_API_URL`, `AUTH_URL`, `PUBLIC_URL`                   |
| `skarb-api` | `api`  | Elysia. Stores the encrypted vaults, applies migrations on startup       | `DATABASE_URL`, `AUTH_API_URL`, `AUTH_ISSUER`, `PUBLIC_URL` |
| `skarb-pg`  | none   | Postgres. Only the API connects to it                                    | nothing                                                     |

Only `skarb-web` has a public domain. The services share no files, so each of them can move to another server: run it there and change the address in the variable.
