/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static
 * @see https://developer.mozilla.org/en-US/docs/Web/API/DataTransferItem/webkitGetAsEntry
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat#style
 */
import { ApiError, downloadFile } from "@/lib/api";
import {
  decryptFile,
  decryptFileInfo,
  encryptFile,
  encryptFileInfo,
} from "@/lib/crypto";
import type { AttachedFile, EncryptedFile } from "@/lib/types";
import { changeStore, keepContents, readContents } from "@/lib/vault-store";

/** Largest size of a file, in bytes. */
const MAX_FILE_SIZE = 10_000_000;

/** Largest size of all files of a vault together, in bytes. */
const MAX_TOTAL_SIZE = 200_000_000;

/** Units of the size of a file, each a thousand times larger than the previous one. */
const UNITS = ["byte", "kilobyte", "megabyte"];

/** Formats the size of a file in the language of the page. */
export function formatSize(size: number): string {
  const power = size < 1000 ? 0 : size < 1_000_000 ? 1 : 2;
  return new Intl.NumberFormat(document.documentElement.lang, {
    style: "unit",
    unit: UNITS[power],
    unitDisplay: power === 0 ? "long" : "short",
    maximumFractionDigits: 1,
  }).format(size / 1000 ** power);
}

/**
 * Decrypts the names and the sizes of files.
 *
 * - skips the files that cannot be decrypted
 */
export async function decryptFiles(
  key: CryptoKey,
  files: EncryptedFile[],
): Promise<AttachedFile[]> {
  const results = await Promise.allSettled(
    files.map(async ({ id, itemId, info }) => ({
      ...(await decryptFileInfo(key, itemId, id, info)),
      id,
      itemId,
    })),
  );
  return results.flatMap((result) =>
    result.status === "fulfilled" ? [result.value] : [],
  );
}

/** Checks that files, and not text or links, are dragged over the page. */
export function hasFiles(event: DragEvent): boolean {
  return event.dataTransfer?.types.includes("Files") ?? false;
}

/**
 * Returns the dropped files.
 *
 * - throws an error if there is a folder among them
 */
export function getDroppedFiles(event: DragEvent): File[] {
  const items = Array.from(event.dataTransfer?.items ?? []);
  if (items.some((item) => item.webkitGetAsEntry()?.isDirectory)) {
    throw new ApiError("not_a_file");
  }
  return Array.from(event.dataTransfer?.files ?? []);
}

/**
 * Encrypts a file and adds it to an entry on this device.
 *
 * - rejects a file that is too large, alone or together with the other files
 * - encrypts the name, the size and the contents
 * - saves the result in the copy of the vault
 */
export async function attachFile(
  key: CryptoKey,
  itemId: string,
  file: File,
  usedSpace: number,
): Promise<void> {
  const { name, size } = file;
  if (size > MAX_FILE_SIZE) {
    throw new ApiError("file_too_large");
  }
  if (usedSpace + size > MAX_TOTAL_SIZE) {
    throw new ApiError("storage_full");
  }
  const id = crypto.randomUUID();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const info = await encryptFileInfo(key, itemId, id, { name, size });
  const contents = await encryptFile(key, itemId, id, bytes);
  await changeStore(
    (store) => ({
      ...store,
      files: [...store.files, { id, itemId, info, isNew: true }],
    }),
    { id, bytes: contents },
  );
}

/** Returns the encrypted contents of a file. Downloads and keeps them if this device does not have them. */
async function loadContents(id: string): Promise<Uint8Array<ArrayBuffer>> {
  const saved = await readContents(id);
  if (saved) {
    return saved;
  }
  const bytes = await downloadFile(id);
  await keepContents({ id, bytes });
  return bytes;
}

/**
 * Saves a decrypted file on the device.
 *
 * - decrypts the contents
 * - passes them to the browser as a download of an unknown type
 */
export async function saveFile(
  key: CryptoKey,
  { id, itemId, name }: AttachedFile,
): Promise<void> {
  const bytes = await decryptFile(key, itemId, id, await loadContents(id));
  const url = URL.createObjectURL(
    new Blob([bytes], { type: "application/octet-stream" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
