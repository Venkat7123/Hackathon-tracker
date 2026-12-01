import type { ChangelogEntry, Hackathon } from "@/lib/schema";

/**
 * "Today" for this app is always the Asia/Kolkata calendar date.
 * Every function that depends on today accepts an optional `today` that is
 * either a Date (converted to its IST calendar date) or an ISO "YYYY-MM-DD"
 * string (used as-is). The default is the current instant.
 */
export type TodayInput = Date | string;

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // India has no DST, so a fixed offset is exact.
const DAY_MS = 24 * 60 * 60 * 1000;

/** Asia/Kolkata calendar date of `now`, as YYYY-MM-DD. */
export function todayIST(now: Date = new Date()): string {
  return new Date(now.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

/** Normalises an optional today input to an IST YYYY-MM-DD string. */
export function resolveToday(today?: TodayInput): string {
  if (today === undefined) return todayIST();
  if (typeof today === "string") return today;
  return todayIST(today);
}

function isoToUtcMs(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

/**
 * Whole calendar days from today until `isoDate` (IST).
 * 0 = today, 1 = tomorrow, negative = in the past.
 */
export function daysUntil(isoDate: string, today?: TodayInput): number {
  return Math.round((isoToUtcMs(isoDate) - isoToUtcMs(resolveToday(today))) / DAY_MS);
}

export type BadgeKind = "closes-today" | "closes-3d" | "closes-7d" | "new" | "updated" | "closed";
export type Badge = { kind: BadgeKind; label: string };

/** Number of days a "New" / "Updated" badge stays visible (inclusive). */
const RECENT_DAYS = 2;

function isRecent(isoDate: string, today: string): boolean {
  const since = -daysUntil(isoDate, today);
  return since >= 0 && since <= RECENT_DAYS;
}

function latestEntry(changelog: ChangelogEntry[]): ChangelogEntry | undefined {
  let latest: ChangelogEntry | undefined;
  for (const entry of changelog) {
    if (!latest || entry.date > latest.date) latest = entry;
  }
  return latest;
}

/**
 * Badges for a card, in display order: deadline state first, then New / Updated.
 * - closed: status is not "open", or the registration deadline has passed.
 * - closes-today / closes-3d / closes-7d: open events only, by days to deadline.
 * - new: firstSeen within the last 2 days.
 * - updated: id in the latest changelog entry's `updated`, or lastUpdated within
 *   the last 2 days and differs from firstSeen. Suppressed when "new" is shown.
 */
export function getBadges(h: Hackathon, changelog: ChangelogEntry[], today?: TodayInput): Badge[] {
  const t = resolveToday(today);
  const badges: Badge[] = [];

  const deadlineDays = h.registrationDeadline ? daysUntil(h.registrationDeadline, t) : null;
  const closed = h.status !== "open" || (deadlineDays !== null && deadlineDays < 0);

  if (closed) {
    badges.push({ kind: "closed", label: "Registration closed" });
  } else if (deadlineDays !== null) {
    if (deadlineDays === 0) {
      badges.push({ kind: "closes-today", label: "Closes today" });
    } else if (deadlineDays <= 3) {
      badges.push({ kind: "closes-3d", label: deadlineDays === 1 ? "1 day left" : `${deadlineDays} days left` });
    } else if (deadlineDays <= 7) {
      badges.push({ kind: "closes-7d", label: `${deadlineDays} days left` });
    }
  }

  // Events from the very first import (earliest changelog entry) are the baseline, not "new".
  const seed = changelog.reduce<ChangelogEntry | undefined>((min, c) => (!min || c.date < min.date ? c : min), undefined);
  const fromInitialSeed = seed?.added.includes(h.id) ?? false;
  const isNew = isRecent(h.firstSeen, t) && !fromInitialSeed;
  if (isNew) {
    badges.push({ kind: "new", label: "New" });
  } else {
    const latest = latestEntry(changelog);
    const inChangelog = latest?.updated.includes(h.id) ?? false;
    const recentlyEdited = h.lastUpdated !== h.firstSeen && isRecent(h.lastUpdated, t);
    if (inChangelog || recentlyEdited) badges.push({ kind: "updated", label: "Updated" });
  }

  return badges;
}
