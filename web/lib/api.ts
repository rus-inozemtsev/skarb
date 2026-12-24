/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/RequestInit#keepalive
 */
import type { EncryptedFile } from "@/lib/types";

/** Error answer of the API. */
export class ApiError extends Error {
  /** Code of the error. */
  readonly code: string;

  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

/**
 * Sends a request to the API on the origin of the page.
 *
 * - reloads the page if the session has ended
 * - throws an error with the code from the answer
 * - returns the answer
 */
async function request(path: string, init: RequestInit): Promise<Response> {
  const response = await fetch(path, init);
  if (response.status === 401) {
    window.location.reload();
  }
  if (!response.ok) {
    const isJson = response.headers
      .get("content-type")
      ?.includes("application/json");
    throw new ApiError((isJson && (await response.json()).error) || "internal");
  }
  return response;
}

/** Sends a request with a body in JSON and returns the decoded answer. */
export async function send<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const response = await request(path, {
    method,
    keepalive: method === "DELETE",
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  return (text ? JSON.parse(text) : null) as T;
}

/** Uploads an encrypted file with its encrypted name and size. */
export async function uploadFile(
  { id, itemId, info }: EncryptedFile,
  body: Uint8Array<ArrayBuffer>,
): Promise<void> {
  await request(`/api/files/${id}?item=${itemId}`, {
    method: "PUT",
    headers: {
      "content-type": "application/octet-stream",
      "x-file-info": info,
    },
    body,
  });
}

/** Downloads an encrypted file. */
export async function downloadFile(
  id: string,
): Promise<Uint8Array<ArrayBuffer>> {
  const response = await request(`/api/files/${id}`, { method: "GET" });
  return new Uint8Array(await response.arrayBuffer());
}
