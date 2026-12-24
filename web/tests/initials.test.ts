/**
 * @see https://bun.sh/docs/test
 */
import { expect, test } from "bun:test";
import { initials } from "@/lib/initials";

test("takes two letters of the name or one letter of the email", () => {
  expect(initials("Анна Мария Ковалёва", "a@example.com")).toBe("АМ");
  expect(initials("anna", "a@example.com")).toBe("A");
  expect(initials("  ", "bob@example.com")).toBe("B");
  expect(initials(null, undefined)).toBe("");
});
