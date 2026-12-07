import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, sessionCookieOptions, signSession, verifySession } from "@/lib/auth/session";
import { userExists } from "./store";

/**
 * Full session check for route handlers: valid signature AND the account still exists.
 * (The proxy only checks the signature, so a removed member is stopped here.)
 */
export async function getMember(req: NextRequest): Promise<string | null> {
  const payload = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (!payload) return null;
  return (await userExists(payload.u)) ? payload.u : null;
}

export function unauthorized() {
  const res = NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}

/** Sets (or renews) the session cookie for this member on the response. */
export async function setSessionCookie(res: NextResponse, username: string) {
  res.cookies.set(SESSION_COOKIE, await signSession({ u: username, iat: Date.now() }), sessionCookieOptions);
}

/** Rejects cross-site form posts: state-changing requests must come from this site. */
export function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return req.headers.get("sec-fetch-site") !== "cross-site";
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

/**
 * Wraps a route handler so a failure to reach the database (offline, DNS, Upstash down) returns a clear
 * 503 message instead of an empty 500.
 */
export function guarded<A extends unknown[]>(handler: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (err) {
      console.error("[api]", err);
      const offline = err instanceof TypeError && /fetch failed/i.test(err.message);
      return NextResponse.json(
        {
          error: offline
            ? "Can't reach the database. Check your internet connection and try again."
            : "Something went wrong on the server. Try again in a moment.",
        },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
  };
}

export async function readJson(req: NextRequest): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await req.json();
    return body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
