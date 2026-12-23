/**
 * @see https://bun.sh/docs/test
 */
import { expect, test } from "bun:test";
import {
  changePassword,
  createVault,
  decryptEntry,
  decryptFile,
  decryptFileInfo,
  encryptEntry,
  encryptFile,
  encryptFileInfo,
  openVault,
  WrongPasswordError,
} from "@/lib/crypto";
import { generatePassword } from "@/lib/generator";
import sample from "./app.json";

const PASSWORD = "Пароль для праверкі é";
const ENTRY = {
  name: "Пошта",
  url: "https://example.com",
  login: "ann",
  password: "correct horse",
  notes: "",
};

test("opens a vault only with its master password", async () => {
  const { vault, key } = await createVault(PASSWORD);
  const id = crypto.randomUUID();
  const data = await encryptEntry(key, id, ENTRY);
  const opened = await openVault(vault, PASSWORD.normalize("NFD"));
  expect(await decryptEntry(opened, id, data)).toEqual(ENTRY);
  await expect(openVault(vault, "another password")).rejects.toBeInstanceOf(
    WrongPasswordError,
  );
});

test("keeps the entries readable after a change of the master password", async () => {
  const { vault, key } = await createVault(PASSWORD);
  const id = crypto.randomUUID();
  const data = await encryptEntry(key, id, ENTRY);
  const changed = await changePassword(vault, PASSWORD, "the next password");
  expect(changed.salt).not.toBe(vault.salt);
  const opened = await openVault(changed, "the next password");
  expect(await decryptEntry(opened, id, data)).toEqual(ENTRY);
  await expect(openVault(changed, PASSWORD)).rejects.toBeInstanceOf(
    WrongPasswordError,
  );
});

test("rejects changed data and data of another entry", async () => {
  const { key } = await createVault(PASSWORD);
  const id = crypto.randomUUID();
  const data = await encryptEntry(key, id, ENTRY);
  const last = data.at(-3) === "A" ? "B" : "A";
  const changed = data.slice(0, -3) + last + data.slice(-2);
  await expect(decryptEntry(key, id, changed)).rejects.toThrow();
  await expect(decryptEntry(key, crypto.randomUUID(), data)).rejects.toThrow();
});

test("hides the text, the exact length and repetitions", async () => {
  const { key } = await createVault(PASSWORD);
  const id = crypto.randomUUID();
  const first = await encryptEntry(key, id, ENTRY);
  const second = await encryptEntry(key, id, { ...ENTRY, password: "x" });
  expect(first).not.toBe(await encryptEntry(key, id, ENTRY));
  expect(first).toHaveLength(second.length);
  expect(atob(first)).not.toContain("correct horse");
});

test("generates passwords with all groups of characters", () => {
  const passwords = Array.from({ length: 200 }, generatePassword);
  expect(new Set(passwords).size).toBe(passwords.length);
  for (const password of passwords) {
    expect(password).toMatch(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w]|.*_).{20}$/,
    );
  }
});

test("opens a vault that the Mac app encrypted", async () => {
  const key = await openVault(sample.vault, sample.password);
  expect(await decryptEntry(key, sample.id, sample.data)).toEqual({
    name: "Пошта",
    url: "https://example.test",
    login: "ann",
    password: 'secret "é"',
    notes: "two\nlines",
  });
});

test("binds a file to its identifier and its entry", async () => {
  const { key } = await createVault(PASSWORD);
  const [item, id] = [crypto.randomUUID(), crypto.randomUUID()];
  const bytes = crypto.getRandomValues(new Uint8Array(3000));
  const data = await encryptFile(key, item, id, bytes);
  expect(data.length).toBe(bytes.length + 28);
  expect(await decryptFile(key, item, id, data)).toEqual(bytes);
  await expect(decryptFile(key, id, item, data)).rejects.toThrow();
  const file = { name: "id_ed25519", size: bytes.length };
  const info = await encryptFileInfo(key, item, id, file);
  expect(await decryptFileInfo(key, item, id, info)).toEqual(file);
  await expect(decryptFileInfo(key, id, id, info)).rejects.toThrow();
});

test("opens a file that the Mac app encrypted", async () => {
  const key = await openVault(sample.vault, sample.password);
  const { id, info, contents } = sample.file;
  expect(await decryptFileInfo(key, sample.id, id, info)).toEqual({
    name: "ключ.pem",
    size: 7,
  });
  const bytes = new Uint8Array(Buffer.from(contents, "base64"));
  expect(await decryptFile(key, sample.id, id, bytes)).toEqual(
    new Uint8Array([75, 69, 89, 0, 255, 10, 33]),
  );
});
