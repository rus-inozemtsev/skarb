/**
 * @see https://github.com/Daninet/hash-wasm#argon2
 * @see https://www.rfc-editor.org/rfc/rfc9106#section-4
 * @see https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/encrypt#aes-gcm
 * @see https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams#additionaldata
 */
import { argon2id } from "hash-wasm";
import type { Entry, FileInfo, Vault } from "@/lib/types";

/** Identifier of the current combination of algorithms and parameters. */
const SCHEME = 1;

/** Parameters of the key derivation in the current scheme. The memory is in kibibytes. */
const DERIVATION = {
  iterations: 3,
  memorySize: 65536,
  parallelism: 4,
  hashLength: 32,
};

const SALT_BYTES = 16;
const KEY_BYTES = 32;
const NONCE_BYTES = 12;

/** Size to a multiple of which the text of an entry is padded, in bytes. */
const PADDING_BLOCK = 256;

/** Context that binds an encrypted vault key to its purpose. */
const KEY_CONTEXT = "skarb/v1/key";

/** Error of a master password that does not open the vault. */
export class WrongPasswordError extends Error {}

type Bytes = Uint8Array<ArrayBuffer>;

/** Returns the context that binds an encrypted entry to its identifier. */
function itemContext(id: string): string {
  return `skarb/v1/item/${id}`;
}

/** Returns the context that binds the encrypted name and size of a file to the file and its entry. */
function fileInfoContext(itemId: string, id: string): string {
  return `skarb/v1/file-info/${itemId}/${id}`;
}

/** Returns the context that binds the encrypted contents of a file to the file and its entry. */
function fileContext(itemId: string, id: string): string {
  return `skarb/v1/file/${itemId}/${id}`;
}

/** Encodes text in UTF-8. */
function toBytes(text: string): Bytes {
  return new TextEncoder().encode(text);
}

/** Encodes bytes in Base64. */
function toBase64(bytes: Bytes): string {
  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
}

/** Decodes bytes from Base64. */
function fromBase64(text: string): Bytes {
  return Uint8Array.from(atob(text), (char) => char.charCodeAt(0));
}

/** Generates random bytes. */
function randomBytes(length: number): Bytes {
  return crypto.getRandomValues(new Uint8Array(length));
}

/** Imports a key that cannot be exported again. */
function importKey(bytes: Bytes): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", bytes, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
}

/**
 * Derives a key from the master password.
 *
 * - normalizes the password
 * - runs Argon2id with the salt
 * - imports the result as a key
 */
async function deriveKey(password: string, salt: Bytes): Promise<CryptoKey> {
  const hash = await argon2id({
    ...DERIVATION,
    password: password.normalize("NFKC"),
    salt,
    outputType: "binary",
  });
  return importKey(new Uint8Array(hash));
}

/**
 * Encrypts bytes with AES-256-GCM.
 *
 * - generates a nonce
 * - authenticates the context together with the ciphertext
 * - returns the nonce and the ciphertext
 */
async function encryptBytes(
  key: CryptoKey,
  context: string,
  bytes: Bytes,
): Promise<Bytes> {
  const iv = randomBytes(NONCE_BYTES);
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: toBytes(context) },
    key,
    bytes,
  );
  const result = new Uint8Array(NONCE_BYTES + ciphertext.byteLength);
  result.set(iv);
  result.set(new Uint8Array(ciphertext), NONCE_BYTES);
  return result;
}

/** Encrypts bytes and encodes the result in Base64. */
async function encrypt(
  key: CryptoKey,
  context: string,
  bytes: Bytes,
): Promise<string> {
  return toBase64(await encryptBytes(key, context, bytes));
}

/** Decrypts the result of the encryption with the same key and context. */
async function decryptBytes(
  key: CryptoKey,
  context: string,
  bytes: Bytes,
): Promise<Bytes> {
  const plaintext = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: bytes.subarray(0, NONCE_BYTES),
      additionalData: toBytes(context),
    },
    key,
    bytes.subarray(NONCE_BYTES),
  );
  return new Uint8Array(plaintext);
}

/** Decrypts a result of the encryption in Base64. */
function decrypt(
  key: CryptoKey,
  context: string,
  data: string,
): Promise<Bytes> {
  return decryptBytes(key, context, fromBase64(data));
}

/** Encodes a value as JSON and pads it with spaces to hide its exact length. */
function toPaddedJson(value: unknown): Bytes {
  const text = toBytes(JSON.stringify(value));
  const size = Math.ceil(text.length / PADDING_BLOCK) * PADDING_BLOCK;
  const padded = new Uint8Array(size).fill(" ".charCodeAt(0));
  padded.set(text);
  return padded;
}

/** Decodes a value from JSON. */
function fromJson<T>(bytes: Bytes): T {
  return JSON.parse(new TextDecoder().decode(bytes)) as T;
}

/** Encrypts the bytes of a vault key with a master password. The hint stays readable. */
async function wrapKey(
  bytes: Bytes,
  password: string,
  hint: string,
): Promise<Vault> {
  const salt = randomBytes(SALT_BYTES);
  const key = await deriveKey(password, salt);
  return {
    scheme: SCHEME,
    salt: toBase64(salt),
    wrappedKey: await encrypt(key, KEY_CONTEXT, bytes),
    hint: hint.trim() || null,
  };
}

/**
 * Decrypts the bytes of a vault key.
 *
 * - rejects an unknown scheme
 * - throws an error if the master password is wrong
 */
async function unwrapKey(vault: Vault, password: string): Promise<Bytes> {
  if (vault.scheme !== SCHEME) {
    throw new Error(`Unknown scheme ${vault.scheme}`);
  }
  const key = await deriveKey(password, fromBase64(vault.salt));
  try {
    return await decrypt(key, KEY_CONTEXT, vault.wrappedKey);
  } catch {
    throw new WrongPasswordError();
  }
}

/** Creates a vault with a random key and returns it with the key. */
export async function createVault(
  password: string,
  hint = "",
): Promise<{ vault: Vault; key: CryptoKey }> {
  const bytes = randomBytes(KEY_BYTES);
  return {
    vault: await wrapKey(bytes, password, hint),
    key: await importKey(bytes),
  };
}

/** Returns the key of a vault. */
export async function openVault(
  vault: Vault,
  password: string,
): Promise<CryptoKey> {
  return importKey(await unwrapKey(vault, password));
}

/** Encrypts the key of a vault with another master password. */
export async function changePassword(
  vault: Vault,
  current: string,
  next: string,
  hint = "",
): Promise<Vault> {
  return wrapKey(await unwrapKey(vault, current), next, hint);
}

/**
 * Encrypts an entry.
 *
 * - encodes the fields as padded JSON
 * - binds the result to the identifier of the entry
 */
export function encryptEntry(
  key: CryptoKey,
  id: string,
  { name, url, login, password, notes }: Entry,
): Promise<string> {
  const entry = { name, url, login, password, notes };
  return encrypt(key, itemContext(id), toPaddedJson(entry));
}

/** Decrypts an entry. */
export async function decryptEntry(
  key: CryptoKey,
  id: string,
  data: string,
): Promise<Entry> {
  return fromJson(await decrypt(key, itemContext(id), data));
}

/** Encrypts the name and the size of a file. */
export function encryptFileInfo(
  key: CryptoKey,
  itemId: string,
  id: string,
  { name, size }: FileInfo,
): Promise<string> {
  return encrypt(
    key,
    fileInfoContext(itemId, id),
    toPaddedJson({ name, size }),
  );
}

/** Decrypts the name and the size of a file. */
export async function decryptFileInfo(
  key: CryptoKey,
  itemId: string,
  id: string,
  info: string,
): Promise<FileInfo> {
  return fromJson(await decrypt(key, fileInfoContext(itemId, id), info));
}

/** Encrypts the contents of a file. */
export function encryptFile(
  key: CryptoKey,
  itemId: string,
  id: string,
  bytes: Bytes,
): Promise<Bytes> {
  return encryptBytes(key, fileContext(itemId, id), bytes);
}

/** Decrypts the contents of a file. */
export function decryptFile(
  key: CryptoKey,
  itemId: string,
  id: string,
  bytes: Bytes,
): Promise<Bytes> {
  return decryptBytes(key, fileContext(itemId, id), bytes);
}
