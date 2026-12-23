/**
 * @see https://bun.sh/docs/test
 */
import { expect, test } from "bun:test";
import {
  changePassword,
  createVault,
  decryptEntry,
  encryptEntry,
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
