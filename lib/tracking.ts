"use client";

import { useCallback, useSyncExternalStore } from "react";
import { isTrackStatus, type TeamEntry, type TrackStatus } from "./tracking-types";

export type { TrackStatus, TeamEntry } from "./tracking-types";

/** Where statuses lived before accounts existed; read once, copied to the account, then removed. */
export const TRACKING_KEY = "ht.tracking.v1";
/** How often an open, visible tab checks for teammates' changes. */
const POLL_MS = 45_000;

type State = {
  ready: boolean;
  me: string | null;
  entries: Record<string, TeamEntry>;
  statuses: Record<string, TrackStatus>;
  error: string | null;
};

const EMPTY: State = Object.freeze({ ready: false, me: null, entries: {}, statuses: {}, error: null }) as State;

let server: { me: string | null; entries: Record<string, TeamEntry> } | null = null;
/** Changes sent but not yet confirmed; shown immediately so the stamp doesn't wait for the network. */
const pending = new Map<string, TeamEntry | null>();
let error: string | null = null;
let snapshot: State = EMPTY;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
let inflight: Promise<void> | null = null;
let imported = false;

function rebuild() {
  if (!server) {
    snapshot = error ? { ...EMPTY, error } : EMPTY;
  } else {
    const entries: Record<string, TeamEntry> = { ...server.entries };
    for (const [id, e] of pending) {
      if (e) entries[id] = e;
      else delete entries[id];
    }
    const statuses: Record<string, TrackStatus> = {};
    for (const [id, e] of Object.entries(entries)) statuses[id] = e.status;
    snapshot = { ready: true, me: server.me, entries, statuses, error };
  }
  for (const l of listeners) l();
}

function toLogin() {
  const next = window.location.pathname + window.location.search;
  window.location.assign(next === "/" ? "/login" : `/login?next=${encodeURIComponent(next)}`);
}

async function refresh(): Promise<void> {
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const res = await fetch("/api/tracking", { cache: "no-store" });
      if (res.status === 401) return toLogin();
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { me: string; statuses: Record<string, TeamEntry> };
      server = { me: data.me, entries: data.statuses ?? {} };
      error = null;
      if (!imported) {
        imported = true;
        void importLocal();
      }
    } catch {
      error = "Can't reach your list right now. Changes may not be saved.";
    } finally {
      inflight = null;
      rebuild();
    }
  })();
  return inflight;
}

/** One-time: copy statuses saved in this browser (before accounts existed) into the account.s list. */
async function importLocal() {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(TRACKING_KEY);
  } catch {
    return;
  }
  if (!raw) return;
  let parsed: Record<string, unknown> = {};
  try {
    const v: unknown = JSON.parse(raw);
    if (v && typeof v === "object" && !Array.isArray(v)) parsed = v as Record<string, unknown>;
  } catch {
    /* unreadable: just drop it */
  }
  const statuses = Object.fromEntries(Object.entries(parsed).filter(([, s]) => isTrackStatus(s)));
  try {
    if (Object.keys(statuses).length > 0) {
      const res = await fetch("/api/tracking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statuses }),
      });
      if (!res.ok) return; // keep the local copy and try again next visit
    }
    window.localStorage.removeItem(TRACKING_KEY);
    await refresh();
  } catch {
    /* try again next visit */
  }
}

function onVisible() {
  if (document.visibilityState === "visible") void refresh();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) {
    void refresh();
    timer = setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, POLL_MS);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      if (timer) clearInterval(timer);
      timer = null;
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    }
  };
}

const getSnapshot = () => snapshot;
const getServerSnapshot = () => EMPTY;

async function save(id: string, status: TrackStatus | null) {
  const me = server?.me ?? "you";
  const mine: TeamEntry | null = status ? { status, by: me, at: new Date().toISOString() } : null;
  pending.set(id, mine);
  rebuild();
  let ok = false;
  try {
    const res = await fetch("/api/tracking", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.status === 401) return toLogin();
    if (!res.ok) throw new Error(String(res.status));
    ok = true;
  } catch {
    /* reported below */
  }
  // Wait for a load that started after the write, so the stamp never flickers back to the old value.
  if (inflight) await inflight;
  await refresh();
  // A newer change to the same event may have been made meanwhile; only clear our own.
  if (pending.get(id) === mine) pending.delete(id);
  error = ok ? error : "That change wasn't saved. Check your connection and try again.";
  rebuild();
}

/**
 * Team tracking status per hackathon id, shared by every signed-in member.
 * `ready` is false until the first load from the server, so render a neutral state until then.
 */
export function useTracking(): State & { setStatus(id: string, s: TrackStatus | null): void } {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const setStatus = useCallback((id: string, s: TrackStatus | null) => void save(id, s), []);
  return { ...state, setStatus };
}
