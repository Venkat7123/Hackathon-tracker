import { NextResponse, type NextRequest } from "next/server";
import { checkNewAccount, MIN_PASSWORD, normalizeUsername } from "@/lib/auth/password";
import { getMember, guarded, readJson, sameOrigin, setSessionCookie, unauthorized } from "@/lib/server/auth";
import { checkSignIn, countSignup, createUser, setPassword, signupAllowed } from "@/lib/server/store";

const noStore = { "Cache-Control": "no-store" };

function clientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}

/** Sign up: { name, password } creates the account and signs in. The name can be a person's or a team's. */
export const POST = guarded(async (req: NextRequest) => {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  const body = await readJson(req);
  const name = normalizeUsername(body?.name);
  const problem = checkNewAccount(name, body?.password);
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });
  const ip = clientIp(req);
  if (!(await signupAllowed(ip))) {
    return NextResponse.json({ error: "Too many new accounts from this network. Try again in an hour." }, { status: 429 });
  }
  if (!(await createUser(name, body!.password as string, null))) {
    return NextResponse.json({ error: `"${name}" is already taken. If it's your team's, sign in with it instead.` }, { status: 409 });
  }
  await countSignup(ip);
  const res = NextResponse.json({ name }, { status: 201, headers: noStore });
  await setSessionCookie(res, name);
  return res;
});

/** Change the account's password: { current, next }. Everyone sharing the account will need the new one. */
export const PATCH = guarded(async (req: NextRequest) => {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  const me = await getMember(req);
  if (!me) return unauthorized();
  const body = await readJson(req);
  const current = typeof body?.current === "string" ? body.current : "";
  const next = typeof body?.next === "string" ? body.next : "";
  if (next.length < MIN_PASSWORD) return NextResponse.json({ error: `Passwords need at least ${MIN_PASSWORD} characters.` }, { status: 400 });
  const check = await checkSignIn(me, current);
  if (check === "locked") return NextResponse.json({ error: "Too many wrong tries. Wait 15 minutes and try again." }, { status: 429 });
  if (check === "bad") return NextResponse.json({ error: "The current password is wrong." }, { status: 400 });
  await setPassword(me, next);
  return NextResponse.json({ ok: true }, { headers: noStore });
});
