/**
 * @see https://github.com/mhart/aws4fetch#readme
 * @see https://docs.aws.amazon.com/AmazonS3/latest/API/API_CreateBucket.html
 * @see https://docs.rustfs.com
 */
import { AwsClient } from "aws4fetch";
import { env } from "./env";

const { endpoint, bucket, accessKeyId, secretAccessKey } = env.s3;

const client = new AwsClient({
  accessKeyId,
  secretAccessKey,
  service: "s3",
  region: "us-east-1",
});

/** Returns the key of a file of a user. */
export function fileKey(userId: string, fileId: string): string {
  return `${encodeURIComponent(userId)}/${fileId}`;
}

/** Returns the code of a failed connection, or the name of another error. */
function errorCode(error: unknown): string {
  if (!(error instanceof Error)) {
    return "unknown";
  }
  return "code" in error ? String(error.code) : error.name;
}

/**
 * Sends a signed request to the storage.
 *
 * - builds the address from the bucket and the key of the object
 * - throws an error without the address if there is no answer or its status is unexpected
 * - returns the answer
 */
async function request(
  method: string,
  key: string,
  expected: number[],
  body?: ArrayBuffer,
): Promise<Response> {
  const url = new URL(`/${bucket}${key && `/${key}`}`, endpoint);
  const response = await client
    .fetch(url.href, { method, body })
    .catch((error) => {
      throw new Error(`Storage did not answer ${method}: ${errorCode(error)}`);
    });
  if (!expected.includes(response.status)) {
    throw new Error(
      `Storage answered ${method} with status ${response.status}`,
    );
  }
  return response;
}

/** Creates the bucket if it does not exist. */
export async function createBucket(): Promise<void> {
  const { status } = await request("HEAD", "", [200, 404]);
  if (status === 404) {
    await request("PUT", "", [200]);
  }
}

/** Saves an object. */
export async function putObject(key: string, body: ArrayBuffer): Promise<void> {
  await request("PUT", key, [200], body);
}

/** Opens the contents of an object. */
export async function getObject(key: string): Promise<Response["body"]> {
  return (await request("GET", key, [200])).body;
}

/**
 * Deletes objects.
 *
 * - sends one request for each object
 * - writes the failed requests to the log
 */
export async function deleteObjects(keys: string[]): Promise<void> {
  const results = await Promise.allSettled(
    keys.map((key) => request("DELETE", key, [200, 204, 404])),
  );
  for (const result of results) {
    if (result.status === "rejected") {
      console.error(result.reason);
    }
  }
}
