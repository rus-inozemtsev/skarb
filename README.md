# Skarb

Password manager that encrypts everything on the client, available at <https://skarb.plotno.by>. The Mac app is in [skarb-desktop](https://github.com/rus-inozemtsev/skarb-desktop).

## Services

| Service     | Folder | Purpose                                                                                                   | Knows only                                                          |
| ----------- | ------ | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `skarb-web` | `web`  | Next.js pages: the landing page and the vault. Forwards `/api/*` to the API                               | `SKARB_API_URL`, `AUTH_URL`, `PUBLIC_URL`                           |
| `skarb-api` | `api`  | Elysia. Stores the encrypted vaults and files, applies migrations and creates the file storage on startup | `DATABASE_URL`, `S3_*`, `AUTH_API_URL`, `AUTH_ISSUER`, `PUBLIC_URL` |
| `skarb-pg`  | none   | Postgres. Only the API connects to it                                                                     | nothing                                                             |
| `skarb-s3`  | none   | RustFS with the encrypted files. Only the API connects to it                                              | nothing                                                             |

Only `skarb-web` has a public domain. The services share no files, so each of them can move to another server: run it there and change the address in the variable.

## Encryption

The Mac app uses the same scheme for the file with the vault on the computer, and it works without an account.

The user has a master password that is separate from the password of the account. It is never sent to the server.

1. When a vault is created, the client generates a random 256-bit vault key.
2. The master password is normalized with NFKC. Argon2id derives a wrapping key from it: version 1.3, a random 16-byte salt, 64 MiB of memory, 3 iterations, 4 lanes, 32 bytes of output. These are the second recommended parameters of [RFC 9106](https://www.rfc-editor.org/rfc/rfc9106#section-4).
3. The wrapping key encrypts the vault key.
4. The vault key encrypts each entry as a whole: the name, the address, the login, the password and the notes. The entry is JSON in UTF-8, padded with spaces to a multiple of 256 bytes.

5. The vault key encrypts each file: its contents, and separately its name and size as JSON with the same padding.

All encryptions use AES-256-GCM with a random 12-byte nonce. The stored value is `nonce || ciphertext || tag`, in Base64 except for the contents of files. The additional data is `skarb/v1/key` for the vault key, `skarb/v1/item/<id>` for an entry, `skarb/v1/file/<entry id>/<id>` for the contents of a file and `skarb/v1/file-info/<entry id>/<id>` for its name and size. So the server cannot pass off one entry or file as another, or move a file to another entry.

The hint of the master password is optional and is **not** encrypted on the client, because it is needed before the vault opens. The clients reject a hint that contains a part of the password. The API returns it only to the signed-in user and stores it encrypted with AES-256-GCM with a key made from `HINT_SECRET`. A stolen database alone does not reveal it, but the owner of the server can read it.

A change of the master password encrypts the same vault key again. The entries and the files stay as they are.

The code is in [`web/lib/crypto.ts`](web/lib/crypto.ts). It uses the Web Crypto API and [hash-wasm](https://github.com/Daninet/hash-wasm) for Argon2id.

### What the server knows

- the identifier of the user, the salt and the encrypted vault key
- the hint of the master password, if there is one
- the number of entries, their approximate sizes and the time of their changes
- for each file, its entry, the exact size and the time of the upload

### What the encryption does not protect from

- **A forgotten master password.** Nobody can recover it. The user can only delete the vault and create a new one.
- **A hint that gives the password away.** The owner of the server can read the hint.
- **A weak master password.** The owner of a stolen database can try passwords, and Argon2id only makes each attempt expensive.
- **Changed code of the website.** The browser loads the code from the server, so the owner of the server, or a person who breaks into it, can send a page that steals the master password. The installed web app is the same website and has the same weakness. The Mac app does not load code from the server.
- **Loss of data.** The server can delete entries or return an earlier version of them.
- **A change of the master password after a leak.** A copy of the database that was made earlier still opens with the previous master password.
- **Malware on the device of the user.**

### The website without a connection

After the sign-in the website keeps a copy of the vault in IndexedDB. The rules of the exchange are the same as in the Mac app: an entry that was changed on both sides stays in both versions.

- The entries and the files are kept as the same ciphertext that the server has. The salt, the encrypted key, the hint, the name and the email are kept as they are.
- The vault key is a `CryptoKey` that cannot be exported. It lives only in the memory of the page and disappears when the vault locks.
- The service worker keeps only the code and the pages without data of a user. It never keeps answers of the API.
- The sign-out sends the last changes and deletes the copy. If something was not sent, the website asks first.

The website is weaker than the Mac app in these points:

- The code comes from the server, as described above. A content security policy with a nonce allows only the scripts of the website and connections only to it, but it does not protect from the server itself.
- Extensions of the browser with access to the page can read an open vault.
- A person with access to the profile of the browser can copy the encrypted data and try master passwords.
- The browser can delete the copy when the disk is full. Changes that were not sent are lost with it. The website asks the browser to keep the data, but the browser may refuse.
- The website works only with an account, and the vault opens without a connection only in a browser where it was opened before.

## Sign-in

Accounts belong to [plotno-auth](https://github.com/rus-inozemtsev/plotno-auth).

- The website uses the session cookie of `*.plotno.by`. The API checks it with a request to the auth API.
- Applications send an access token in the `Authorization: Bearer` header. The API checks its signature with the public keys of the auth API.

## API

| Request                    | Action                                                                                                                                                                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /api/me`              | `id`, `name`, `email` and `language` of the user                                                                                                                                                                       |
| `PUT /api/me/language`     | Saves the language in the account |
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

## Keyboard

Every main function is available without a mouse. In the vault the search field has the focus.

| Keys           | Action                                         |
| -------------- | ---------------------------------------------- |
| `⌘K` or `/`    | Moves the focus to the search                  |
| `↑` `↓`        | Selects an entry                               |
| `Enter`        | Copies the password                            |
| `Shift+Enter`  | Copies the login                               |
| `N` or `⌥N`    | Adds an entry                                  |
| `⌘E` or `E`    | Edits the selected entry                       |
| `⌘O` or `⌥F`   | Opens the files of the selected entry          |
| `⌘⌫` or `⌫`    | Deletes the selected entry                     |
| `⌘Z`           | Undoes the deletion                            |
| `⌘Enter`       | Saves the form                                 |
| `⌥G`           | Generates a password in the form of an entry   |
| `⌥1` `⌥2` `⌥3` | Generates a password of 8, 12 or 16 characters |
| `⌥V`           | Shows or hides the password in this form       |
| `⌥L`           | Locks the vault                                |
| `⌘/` or `?`    | Shows the list of the keys                     |

On other systems `⌘` is `Ctrl` and `⌥` is `Alt`. Keys without modifiers work outside the search. A deletion can be undone for a few seconds, and closing the page completes it.

A generated password has lowercase and uppercase letters, digits and `_`, at least one of each. A double click selects it as a whole.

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

Test the encryption in `web`:

```bash
bun test
```

The tests of the API need an empty Postgres database and an S3 storage. Set `DATABASE_URL` and the `S3_*` variables and run in `api`:

```bash
bun test
```

## Deployment

Compose `skarb` in Dokploy, project plotno.by, branch `main`. The variables are described in `.env.example`.

## License

The code is available under the [Apache License 2.0](LICENSE). You may read, change and distribute it if you keep the license and the [NOTICE](NOTICE) file with the link to the original source.
