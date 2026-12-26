/**
 * @see https://bun.sh/docs/runtime/env
 */

/**
 * Reads a required environment variable.
 *
 * - looks up the variable by name
 * - throws an error if the variable is missing or empty
 * - returns the value
 */
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is not set`);
  }
  return value;
}

/**
 * Reads a required environment variable with a list.
 *
 * - splits the value by commas
 * - removes the spaces around the items and the empty items
 * - throws an error if the list is empty
 */
function requiredList(name: string): string[] {
  const items = required(name)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  if (items.length === 0) {
    throw new Error(`Environment variable ${name} has no values`);
  }
  return items;
}

/** Settings of the service. All of them come from the environment. */
export const env = {
  /** Connection string of the Postgres database. */
  databaseUrl: required("DATABASE_URL"),
  /** Address at which this service reaches the auth API. */
  authApiUrl: required("AUTH_API_URL"),
  /** Accepted issuers of the access tokens. */
  authIssuers: requiredList("AUTH_ISSUER"),
  /** Public origin of Skarb. It is the audience of the access tokens. */
  publicUrl: new URL(required("PUBLIC_URL")).origin,
  /** Secret that encrypts the hints of the master passwords in the database. */
  hintSecret: required("HINT_SECRET"),
  /** Object storage with the encrypted files. */
  s3: {
    /** Address of the storage. */
    endpoint: required("S3_ENDPOINT"),
    /** Name of the bucket. It is created on startup. */
    bucket: required("S3_BUCKET"),
    accessKeyId: required("S3_ACCESS_KEY_ID"),
    secretAccessKey: required("S3_SECRET_ACCESS_KEY"),
  },
  /** Port on which the service listens. */
  port: Number(process.env.PORT ?? 3000),
};
