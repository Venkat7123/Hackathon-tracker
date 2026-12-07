import { NextResponse, type NextRequest } from "next/server";
import { getAllHackathons } from "@/lib/data";
import { isTrackStatus, type TrackStatus } from "@/lib/tracking-types";
import { getMember, guarded, readJson, sameOrigin, setSessionCookie, unauthorized } from "@/lib/server/auth";
import { getTeamStatuses, importStatuses, setTeamStatus } from "@/lib/server/store";

const noStore = { "Cache-Control": "no-store" };

function knownIds(): Set<string> {
  return new Set(getAllHackathons().map((h) => h.id));
}

/** This account's statuses (shared by everyone signed in to it), plus the account name. Also renews the session cookie. */
export const GET = guarded(async (req: NextRequest) => {
  const me = await getMember(req);
  if (!me) return unauthorized();
  const res = NextResponse.json({ me, statuses: await getTeamStatuses(me) }, { headers: noStore });
  await setSessionCookie(res, me);
  return res;
});

/** Set or clear one event's status on this account: { id, status: TrackStatus | null }. */
export const PUT = guarded(async (req: NextRequest) => {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  const me = await getMember(req);
  if (!me) return unauthorized();
  const body = await readJson(req);
  const id = typeof body?.id === "string" ? body.id : "";
  const status = body?.status ?? null;
  if (!knownIds().has(id)) return NextResponse.json({ error: "Unknown event." }, { status: 400 });
  if (status !== null && !isTrackStatus(status)) return NextResponse.json({ error: "Unknown status." }, { status: 400 });
  await setTeamStatus(me, id, status);
  return NextResponse.json({ ok: true }, { headers: noStore });
});

/** One-time copy of statuses saved in this browser before accounts existed: { statuses: { id: status } }. */
export const POST = guarded(async (req: NextRequest) => {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  const me = await getMember(req);
  if (!me) return unauthorized();
  const body = await readJson(req);
  const raw = body?.statuses;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return NextResponse.json({ error: "Nothing to import." }, { status: 400 });
  const ids = knownIds();
  const entries = Object.entries(raw as Record<string, unknown>)
    .filter((e): e is [string, TrackStatus] => ids.has(e[0]) && isTrackStatus(e[1]))
    .slice(0, 500);
  const added = await importStatuses(me, entries);
  return NextResponse.json({ added }, { headers: noStore });
});
