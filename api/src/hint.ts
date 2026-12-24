/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/encrypt
 * @see https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams
 */
import { env } from "./env";

/** Number of bytes in the nonce. */
const NONCE_SIZE = 12;

/** Key that encrypts the hints in the database. It is made from the secret of the service. */
const key = crypto.subtle
  .digest("SHA-256", new TextEncoder().encode(env.hintSecret))
  .then((hash) =>
    crypto.subtle.importKey("raw", hash, "AES-GCM", false, [
      "encrypt",
      "decrypt",
    ]),
  );

/** Builds the parameters that bind a hint to its user. */
function parameters(userId: string, iv: Uint8Array<ArrayBuffer>) {
  const additionalData = new TextEncoder().encode(`skarb/hint/${userId}`);
  return { name: "AES-GCM", iv, additionalData };
}

/** Encrypts the hint of a user for the database. */
export async function encryptHint(
  userId: string,
  hint: string,
): Promise<string> {
  const nonce = crypto.getRandomValues(new Uint8Array(NONCE_SIZE));
  const encrypted = await crypto.subtle.encrypt(
    parameters(userId, nonce),
    await key,
    new TextEncoder().encode(hint),
  );
  return Buffer.concat([nonce, new Uint8Array(encrypted)]).toString("base64");
}

/** Decrypts the hint of a user, or returns null if the secret of the service has changed. */
export async function decryptHint(
  userId: string,
  data: string,
): Promise<string | null> {
  const bytes = new Uint8Array(Buffer.from(data, "base64"));
  try {
    const hint = await crypto.subtle.decrypt(
      parameters(userId, bytes.slice(0, NONCE_SIZE)),
      await key,
      bytes.slice(NONCE_SIZE),
    );
    return new TextDecoder().decode(hint);
  } catch (error) {
    console.error("Failed to decrypt a hint", error);
    return null;
  }
}
