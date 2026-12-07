import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/session";
import { normalizeUsername } from "@/lib/auth/password";
import { guarded, readJson, sameOrigin, setSessionCookie } from "@/lib/server/auth";
import { checkSignIn } from "@/lib/server/store";

/** Sign in: { username, password } -> sets the session cookie. */
export const POST = guarded(async (req: NextRequest) => {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  const body = await readJson(req);
  const username = normalizeUsername(body?.username);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!username || !password) return NextResponse.json({ error: "Enter your name and password." }, { status: 400 });

  const result = await checkSignIn(username, password);
  if (result === "locked") {
    return NextResponse.json({ error: "Too many wrong tries for this name. Wait 15 minutes and try again." }, { status: 429 });
  }
  if (result === "bad") return NextResponse.json({ error: "That name and password don't match." }, { status: 401 });

  const res = NextResponse.json({ username });
  await setSessionCookie(res, username);
  return res;
});

/** Sign out: clears the session cookie. */
export const DELETE = guarded(async (req: NextRequest) => {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
});
