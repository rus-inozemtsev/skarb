/**
 * Returns the letters for the circle of a user.
 *
 * - takes the first letters of the first two words of the name
 * - takes the first letter of the email if there is no name
 */
export function initials(name?: string | null, email?: string | null): string {
  const words = name?.trim().split(/\s+/).slice(0, 2) ?? [];
  const letters = words.map((word) => [...word][0] ?? "").join("");
  return (letters || ([...(email ?? "")][0] ?? "")).toUpperCase();
}
