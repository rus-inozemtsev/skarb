# Skarb

**Status: alpha.**

Password manager that encrypts everything on the client, available at <https://skarb.plotno.by>. The Mac app is in [skarb-desktop](https://github.com/rus-inozemtsev/skarb-desktop).

## The former vault on the website

The vault also opened at `/app`. It was removed, and its code is in the history of the repository. `/app` leads to the landing page. `/sw.js` removes the former service worker and its caches when a browser that has them checks for an update, for example at the next visit of `/app`. The encrypted copy in IndexedDB stays there until the visitor deletes the data of the site.

## Services

| Service     | Folder | Purpose                                                                                                   | Knows only                                                          |
| ----------- | ------ | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `skarb-web` | `web`  | Next.js pages: the landing page and the legal pages. Forwards `/api/*` to the API                         | `SKARB_API_URL`, `PUBLIC_URL`                                       |
| `skarb-api` | `api`  | Elysia. Stores the encrypted vaults and files, applies migrations and creates the file storage on startup | `DATABASE_URL`, `S3_*`, `AUTH_API_URL`, `AUTH_ISSUER`, `PUBLIC_URL` |
| `skarb-pg`  | none   | Postgres. Only the API connects to it                                                                     | nothing                                                             |
| `skarb-s3`  | none   | RustFS with the encrypted files. Only the API connects to it                                              | nothing                                                             |

Only `skarb-web` has a public domain. The services share no files, so each of them can move to another server: run it there and change the address in the variable.

## Encryption

The client is the Mac app. It uses the same scheme for the file with the vault on the computer, and it works without an account.

The user has a master password that is separate from the password of the account. It is never sent to the server.

1. When a vault is created, the client generates a random 256-bit vault key.
2. The master password is normalized with NFKC. Argon2id derives a wrapping key from it: version 1.3, a random 16-byte salt, 64 MiB of memory, 3 iterations, 4 lanes, 32 bytes of output. These are the second recommended parameters of [RFC 9106](https://www.rfc-editor.org/rfc/rfc9106#section-4).
3. The wrapping key encrypts the vault key.
4. The vault key encrypts each entry as a whole: the name, the address, the login, the password and the notes. The entry is JSON in UTF-8, padded with spaces to a multiple of 256 bytes.

5. The vault key encrypts each file: its contents, and separately its name and size as JSON with the same padding.

All encryptions use AES-256-GCM with a random 12-byte nonce. The stored value is `nonce || ciphertext || tag`, in Base64 except for the contents of files. The additional data is `skarb/v1/key` for the vault key, `skarb/v1/item/<id>` for an entry, `skarb/v1/file/<entry id>/<id>` for the contents of a file and `skarb/v1/file-info/<entry id>/<id>` for its name and size. So the server cannot pass off one entry or file as another, or move a file to another entry.

The hint of the master password is optional and is **not** encrypted on the client, because it is needed before the vault opens. The app rejects a hint that contains a part of the password. The API returns it only to the signed-in user and stores it encrypted with AES-256-GCM with a key made from `HINT_SECRET`. A stolen database alone does not reveal it, but the owner of the server can read it.

A change of the master password encrypts the same vault key again. The entries and the files stay as they are.

The code is in [`crypto.rs`](https://github.com/rus-inozemtsev/skarb-desktop/blob/main/src-tauri/src/crypto.rs) of the Mac app.

### What the server knows

- the identifier of the user, the salt and the encrypted vault key
- the hint of the master password, if there is one
- the number of entries, their approximate sizes and the time of their changes
- for each file, its entry, the exact size and the time of the upload

### What the encryption does not protect from

- **A forgotten master password.** Nobody can recover it. A vault without an account can be deleted and created again. The app deletes a vault in an account together with the vault of the computer if the user is signed in.
- **A hint that gives the password away.** The owner of the server can read the hint.
- **A weak master password.** The owner of a stolen database can try passwords, and Argon2id only makes each attempt expensive.
- **Loss of data.** The server can delete entries or return an earlier version of them.
- **A change of the master password after a leak.** A copy of the database that was made earlier still opens with the previous master password.
- **Malware on the device of the user.**

## Sign-in

Accounts belong to [plotno-auth](https://github.com/rus-inozemtsev/plotno-auth).

- The API also accepts the session cookie of `*.plotno.by` and checks it with a request to the auth API. Nothing uses it now.
- The Mac app sends an access token in the `Authorization: Bearer` header. The API checks its signature with the public keys of the auth API.

## API

| Request                    | Action                                                                                                                                                                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /api/me`              | `id`, `name`, `email` and `language` of the user                                                                                                                                                 |
| `PUT /api/me/language`     | Saves the language in the account                                                                                                                                                                |
| `POST /api/sign-out`       | Ends the session on all sites of `*.plotno.by`                                                                                                                                                   |
| `GET /api/vault`           | Encrypted key of the vault: `scheme`, `salt`, `wrappedKey`, `hint`, or `null`                                                                                                                    |
| `POST /api/vault`          | Creates the vault. Answers 409 if it exists                                                                                                                                                      |
| `PUT /api/vault`           | Replaces the encrypted key and the hint. Answers 409 if `previousKey` is not the current one                                                                                                     |
| `DELETE /api/vault`        | Deletes the vault with all entries and files                                                                                                                                                     |
| `GET /api/items`           | All encrypted entries: `id`, `data`, `revision`                                                                                                                                                  |
| `PUT /api/items/:id`       | Creates an entry with `revision` 0, or replaces the given revision. Answers 409 if the revision differs                                                                                          |
| `DELETE /api/items/:id`    | Deletes an entry with its files. With `?revision=`, only this revision, and answers 409 if the entry has another one                                                                             |
| `GET /api/files`           | The files of all entries: `id`, `itemId`, `info`                                                                                                                                                 |
| `PUT /api/files/:id?item=` | Adds an encrypted file to an entry. The body has the contents, the header `X-File-Info` has the encrypted name and size. Answers 413 if the file is too large, and 409 if there is no space left |
| `GET /api/files/:id`       | Encrypted contents of a file                                                                                                                                                                     |
| `DELETE /api/files/:id`    | Deletes a file                                                                                                                                                                                   |

A file never changes after the upload. Repeating the same upload is safe. The limits are in [`api/src/routes/files.ts`](api/src/routes/files.ts).

## Run locally

1. Copy `.env.example` to `.env`.
2. Start the services and open <http://localhost:3710>:

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml up --build
```

## Checks

Install the pre-commit hook once. It runs the linter, the formatter and the type checker of Bun in `api` and in `web`:

```bash
bun install
```

Run the same checks by hand:

```bash
bun run check
```

The tests of the API need an empty Postgres database and an S3 storage. Set `DATABASE_URL` and the `S3_*` variables and run in `api`:

```bash
bun test
```

## Deployment

Compose `skarb` in Dokploy, project plotno.by, branch `main`. The variables are described in `.env.example`.

## License

[PolyForm Strict License 1.0.0](LICENSE) with [additional permissions](ADDITIONAL-PERMISSIONS.md).
