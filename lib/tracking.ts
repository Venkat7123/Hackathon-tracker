"use client";

import { useCallback, useSyncExternalStore } from "react";

export type TrackStatus = "interested" | "registered" | "submitted" | "not-going";

export const TRACKING_KEY = "ht.tracking.v1";
const VALID: ReadonlySet<string> = new Set<TrackStatus>(["interested", "registered", "submitted", "not-going"]);

type Statuses = Record<string, TrackStatus>;
const EMPTY: Statuses = Object.freeze({}) as Statuses;

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedValue: Statuses = EMPTY;
/** In-memory copy used only when localStorage is unavailable or rejects writes. */
let memoryRaw: string | null | undefined;

function readRaw(): string | null {
  if (memoryRaw !== undefined) return memoryRaw;
  try {
    return window.localStorage.getItem(TRACKING_KEY);
  } catch {
    return null;
  }
}

function parse(raw: string | null): Statuses {
  if (!raw) return EMPTY;
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) return EMPTY;
    const out: Statuses = {};
    for (const [id, s] of Object.entries(data as Record<string, unknown>)) {
      if (typeof s === "string" && VALID.has(s)) out[id] = s as TrackStatus;
    }
    return out;
  } catch {
    return EMPTY;
  }
}

/** Stable snapshot: only re-parses when the raw stored string changes. */
function getSnapshot(): Statuses {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedValue = parse(raw);
  }
  return cachedValue;
}

function getServerSnapshot(): Statuses {
  return EMPTY;
}

function notify() {
  for (const l of listeners) l();
}

function onStorage(e: StorageEvent) {
  if (e.key === null || e.key === TRACKING_KEY) notify();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

function write(next: Statuses) {
  const raw = Object.keys(next).length === 0 ? null : JSON.stringify(next);
  try {
    if (raw === null) window.localStorage.removeItem(TRACKING_KEY);
    else window.localStorage.setItem(TRACKING_KEY, raw);
    memoryRaw = undefined;
  } catch {
    // Storage full or blocked (private mode): keep the value in memory for this session.
    memoryRaw = raw;
  }
  notify();
}

const noopSubscribe = () => () => {};

/**
 * Personal tracking status per hackathon id, persisted in localStorage and synced
 * across tabs. `ready` is false during SSR and hydration, so render a neutral
 * state until it flips to true to avoid hydration mismatches.
 */
export function useTracking(): {
  statuses: Record<string, TrackStatus>;
  setStatus(id: string, s: TrackStatus | null): void;
  ready: boolean;
} {
  const statuses = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ready = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  const setStatus = useCallback((id: string, s: TrackStatus | null) => {
    const next: Statuses = { ...getSnapshot() };
    if (s === null) delete next[id];
    else next[id] = s;
    write(next);
  }, []);

  return { statuses, setStatus, ready };
}
