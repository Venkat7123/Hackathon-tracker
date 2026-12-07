import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

/** scrypt with Node's defaults (N=16384, r=8, p=1), a 16-byte salt and a 64-byte key. */
const KEYLEN = 64;

function scryptAsync(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, KEYLEN, (err, key) => (err ? reject(err) : resolve(key))),
  );
}

/** Stored as "scrypt$<salt b64>$<key b64>". */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, saltB64, keyB64] = stored.split("$");
  if (scheme !== "scrypt" || !saltB64 || !keyB64) return false;
  const expected = Buffer.from(keyB64, "base64");
  const actual = await scryptAsync(password, Buffer.from(saltB64, "base64"));
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export const USERNAME_RE = /^[a-z0-9][a-z0-9_.-]{1,23}$/;
export const MIN_PASSWORD = 8;

/** Account names are case-insensitive, and spaces become dashes: "Code Crew" -> "code-crew". */
export function normalizeUsername(raw: unknown): string {
  return typeof raw === "string" ? raw.trim().toLowerCase().replace(/\s+/g, "-") : "";
}

/** Returns an error message, or null when the pair is acceptable for a new account. */
export function checkNewAccount(username: string, password: unknown): string | null {
  if (!USERNAME_RE.test(username)) return "Names are 2 to 24 characters: letters, numbers, spaces, dot, dash or underscore.";
  if (typeof password !== "string" || password.length < MIN_PASSWORD) return `Passwords need at least ${MIN_PASSWORD} characters.`;
  if (password.length > 200) return "That password is too long.";
  return null;
}
