/**
 * @see https://elysiajs.com/essential/validation.html
 */
import { t } from "elysia";

/** Text in the Base64 encoding. */
export function base64(limits: { minLength: number; maxLength: number }) {
  return t.String({ ...limits, pattern: "^[A-Za-z0-9+/]+={0,2}$" });
}
