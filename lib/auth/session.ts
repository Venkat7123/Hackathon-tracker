/**
 * Signed session cookie. Uses Web Crypto only, so it runs in both the proxy and route handlers.
 *
 * Cookie value: base64url(JSON payload) + "." + base64url(HMAC-SHA256(payload, SESSION_SECRET)).
 * The cookie is re-issued on every tracking fetch, so a member stays signed in until they sign out.
 */

export const SESSION_COOKIE = "ht_session";
/** Browsers cap cookie lifetime at 400 days; the cookie is renewed on use, so it never runs out in practice. */
export const SESSION_MAX_AGE = 400 * 24 * 60 * 60;

export type SessionPayload = { u: string; iat: number };

const enc = new TextEncoder();
const dec = new TextDecoder();

function toB64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]*$/.test(s)) return null;
  try {
    const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (s.length % 4)) % 4));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

export function getSecret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET is missing or shorter than 32 characters.");
  return s;
}

async function hmacKey(secret: string) {
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function signSession(payload: SessionPayload, secret = getSecret()): Promise<string> {
  const body = toB64url(enc.encode(JSON.stringify(payload)));
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(body)));
  return `${body}.${toB64url(sig)}`;
}

/** Returns the payload when the signature is valid, otherwise null. Never throws on bad input. */
export async function verifySession(value: string | undefined | null, secret = getSecret()): Promise<SessionPayload | null> {
  if (!value) return null;
  const [body, sig, extra] = value.split(".");
  if (!body || !sig || extra !== undefined) return null;
  const sigBytes = fromB64url(sig);
  const bodyBytes = fromB64url(body);
  if (!sigBytes || !bodyBytes) return null;
  const ok = await crypto.subtle.verify("HMAC", await hmacKey(secret), sigBytes as BufferSource, enc.encode(body));
  if (!ok) return null;
  try {
    const p: unknown = JSON.parse(dec.decode(bodyBytes));
    if (!p || typeof p !== "object") return null;
    const { u, iat } = p as Record<string, unknown>;
    if (typeof u !== "string" || typeof iat !== "number") return null;
    return { u, iat };
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_MAX_AGE,
};

/** Only same-site paths are allowed as a post-login destination. */
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/";
  if (next.startsWith("/login") || next.startsWith("/signup")) return "/";
  return next;
}
