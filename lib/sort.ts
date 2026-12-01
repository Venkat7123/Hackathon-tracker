import type { Hackathon } from "@/lib/schema";
import { resolveToday, type TodayInput } from "@/lib/deadline";

export type Tier = 1 | 2 | 3;

const HOME_STATE = "tamil nadu";

function isTamilNadu(state: string | null): boolean {
  return state !== null && state.trim().toLowerCase() === HOME_STATE;
}

/**
 * 1 = Tamil Nadu offline/hybrid, 2 = online (anywhere, including TN-organised),
 * 3 = offline/hybrid outside Tamil Nadu (or with unknown state).
 */
export function getTier(h: Hackathon): Tier {
  if (h.mode === "online") return 2;
  if (isTamilNadu(h.state)) return 1;
  return 3;
}

/**
 * Archived = not shown on the main list:
 * status closed/ended/cancelled, registration deadline passed, or endDate passed.
 */
export function isArchived(h: Hackathon, today?: TodayInput): boolean {
  if (h.status !== "open") return true;
  const t = resolveToday(today);
  if (h.endDate && h.endDate < t) return true;
  if (h.registrationDeadline && h.registrationDeadline < t) return true;
  return false;
}

/** Sort key: deadline, else startDate, else null (goes last). */
function dateKey(h: Hackathon): string | null {
  return h.registrationDeadline ?? h.startDate ?? null;
}

function compareWithinTier(a: Hackathon, b: Hackathon): number {
  const ka = dateKey(a);
  const kb = dateKey(b);
  if (ka !== kb) {
    if (ka === null) return 1;
    if (kb === null) return -1;
    return ka < kb ? -1 : 1;
  }
  return a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
}

/** Returns a new array sorted by tier, then deadline (startDate fallback, missing last). */
export function sortHackathons(list: Hackathon[]): Hackathon[] {
  return [...list].sort((a, b) => getTier(a) - getTier(b) || compareWithinTier(a, b));
}

/** Active (non-archived) events, grouped by tier, each group sorted. */
export function groupByTier(list: Hackathon[], today?: TodayInput): Record<Tier, Hackathon[]> {
  const t = resolveToday(today);
  const groups: Record<Tier, Hackathon[]> = { 1: [], 2: [], 3: [] };
  for (const h of sortHackathons(list)) {
    if (!isArchived(h, t)) groups[getTier(h)].push(h);
  }
  return groups;
}
