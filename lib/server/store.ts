import { Redis } from "@upstash/redis";
import type { TrackStatus } from "@/lib/tracking-types";
import { TRACK_STATUSES } from "@/lib/tracking-types";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

/**
 * Account data in Upstash Redis (connected through Vercel, keys KV_REST_API_URL / KV_REST_API_TOKEN).
 * An account is one name + password. A team shares one account, so everyone signed in to it shares one list.
 *   ht:users              hash     name    -> JSON { hash, createdAt, createdBy }
 *   ht:status:<name>      hash     eventId -> JSON { s, by, at }   (each account's own list)
 *   ht:fail:<name>        counter  failed sign-ins (expires after 15 minutes)
 *   ht:signup:<ip>        counter  accounts created from one IP (expires after 1 hour)
 */
const USERS = "ht:users";
const statusKey = (account: string) => `ht:status:${account}`;
const failKey = (u: string) => `ht:fail:${u}`;
const signupKey = (ip: string) => `ht:signup:${ip}`;
const MAX_SIGNUPS_PER_HOUR = 20;
const MAX_FAILS = 10;
const FAIL_WINDOW = 15 * 60;

let client: Redis | null = null;
function redis(): Redis {
  if (!client) {
    const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!url || !token) throw new Error("Redis is not configured: KV_REST_API_URL and KV_REST_API_TOKEN are missing.");
    // automaticDeserialization off: values are stored and parsed as JSON strings by this module.
    client = new Redis({ url, token, automaticDeserialization: false });
  }
  return client;
}

type UserRecord = { hash: string; createdAt: string; createdBy: string | null };
export type Member = { username: string; createdAt: string; createdBy: string | null };
export type TeamStatus = { status: TrackStatus; by: string; at: string };

function parseJson<T>(raw: unknown): T | null {
  if (typeof raw !== "string") return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/** HGETALL without automatic deserialization comes back as a flat [field, value, ...] array; accept both shapes. */
async function hashAll(key: string): Promise<Record<string, string>> {
  const raw: unknown = await redis().hgetall(key);
  if (!raw) return {};
  if (Array.isArray(raw)) {
    const out: Record<string, string> = {};
    for (let i = 0; i + 1 < raw.length; i += 2) out[String(raw[i])] = String(raw[i + 1]);
    return out;
  }
  return raw as Record<string, string>;
}

export async function userExists(username: string): Promise<boolean> {
  return (await redis().hexists(USERS, username)) === 1;
}

/** Creates the account; returns false when the username is taken. */
export async function createUser(username: string, password: string, createdBy: string | null): Promise<boolean> {
  const rec: UserRecord = { hash: await hashPassword(password), createdAt: new Date().toISOString(), createdBy };
  return (await redis().hsetnx(USERS, username, JSON.stringify(rec))) === 1;
}

export async function setPassword(username: string, password: string): Promise<boolean> {
  const rec = parseJson<UserRecord>(await redis().hget(USERS, username));
  if (!rec) return false;
  await redis().hset(USERS, { [username]: JSON.stringify({ ...rec, hash: await hashPassword(password) }) });
  return true;
}

export async function removeUser(username: string): Promise<boolean> {
  return (await redis().hdel(USERS, username)) === 1;
}

export async function listMembers(): Promise<Member[]> {
  const all = await hashAll(USERS);
  return Object.entries(all)
    .map(([username, raw]) => {
      const r = parseJson<UserRecord>(raw);
      return { username, createdAt: r?.createdAt ?? "", createdBy: r?.createdBy ?? null };
    })
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export type SignInResult = "ok" | "bad" | "locked";

/** Checks the password, with a per-username limit of 10 failures per 15 minutes. */
export async function checkSignIn(username: string, password: string): Promise<SignInResult> {
  const r = redis();
  const fails = Number((await r.get(failKey(username))) ?? 0);
  if (fails >= MAX_FAILS) return "locked";
  const rec = parseJson<UserRecord>(await r.hget(USERS, username));
  const ok = rec ? await verifyPassword(password, rec.hash) : false;
  if (ok) {
    if (fails) await r.del(failKey(username));
    return "ok";
  }
  const n = await r.incr(failKey(username));
  if (n === 1) await r.expire(failKey(username), FAIL_WINDOW);
  return "bad";
}

/** Up to 20 new accounts per IP per hour (a college or hostel network shares one IP). Only created accounts count. */
export async function signupAllowed(ip: string): Promise<boolean> {
  return Number((await redis().get(signupKey(ip))) ?? 0) < MAX_SIGNUPS_PER_HOUR;
}

export async function countSignup(ip: string): Promise<void> {
  const n = await redis().incr(signupKey(ip));
  if (n === 1) await redis().expire(signupKey(ip), 60 * 60);
}

/** Removes an account and its list. */
export async function deleteAccount(name: string): Promise<boolean> {
  const removed = await removeUser(name);
  await redis().del(statusKey(name), failKey(name));
  return removed;
}

export async function getTeamStatuses(account: string): Promise<Record<string, TeamStatus>> {
  const all = await hashAll(statusKey(account));
  const out: Record<string, TeamStatus> = {};
  for (const [id, raw] of Object.entries(all)) {
    const v = parseJson<{ s: string; by: string; at: string }>(raw);
    if (v && (TRACK_STATUSES as readonly string[]).includes(v.s)) out[id] = { status: v.s as TrackStatus, by: v.by, at: v.at };
  }
  return out;
}

export async function setTeamStatus(account: string, id: string, status: TrackStatus | null): Promise<void> {
  if (status === null) await redis().hdel(statusKey(account), id);
  else await redis().hset(statusKey(account), { [id]: JSON.stringify({ s: status, by: account, at: new Date().toISOString() }) });
}

/** Copies statuses saved in one browser before accounts existed. Never overwrites one already on the account. */
export async function importStatuses(account: string, entries: [string, TrackStatus][]): Promise<number> {
  const at = new Date().toISOString();
  let added = 0;
  for (const [id, s] of entries) {
    added += await redis().hsetnx(statusKey(account), id, JSON.stringify({ s, by: account, at }));
  }
  return added;
}
