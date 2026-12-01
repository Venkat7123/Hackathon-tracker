import type { EventType, Hackathon, Mode } from "@/lib/schema";
import { daysUntil, resolveToday, type TodayInput } from "@/lib/deadline";

export type Filters = {
  query: string;
  /** empty = any */
  modes: Mode[];
  /** empty = any */
  types: EventType[];
  /** free = amount 0, paid = amount > 0; events with unknown fee match only "any" */
  fee: "any" | "free" | "paid";
  /** empty = any; matched against `state` case-insensitively */
  states: string[];
  /** keep only events whose deadline is today..today+N (IST); null = no limit */
  deadlineWithinDays: number | null;
};

export const EMPTY_FILTERS: Filters = {
  query: "",
  modes: [],
  types: [],
  fee: "any",
  states: [],
  deadlineWithinDays: null,
};

function matchesQuery(h: Hackathon, q: string): boolean {
  if (!q) return true;
  const haystack = [h.name, h.organizer, h.city ?? "", ...h.themes].join("\n").toLowerCase();
  return haystack.includes(q);
}

export function applyFilters(list: Hackathon[], f: Filters, today?: TodayInput): Hackathon[] {
  const q = f.query.trim().toLowerCase();
  const states = new Set(f.states.map((s) => s.trim().toLowerCase()));
  const t = resolveToday(today);

  return list.filter((h) => {
    if (!matchesQuery(h, q)) return false;
    if (f.modes.length && !f.modes.includes(h.mode)) return false;
    if (f.types.length && !f.types.includes(h.type)) return false;
    if (f.fee === "free" && h.fee.amount !== 0) return false;
    if (f.fee === "paid" && !(h.fee.amount !== null && h.fee.amount > 0)) return false;
    if (states.size && !(h.state && states.has(h.state.trim().toLowerCase()))) return false;
    if (f.deadlineWithinDays !== null) {
      if (!h.registrationDeadline) return false;
      const d = daysUntil(h.registrationDeadline, t);
      if (d < 0 || d > f.deadlineWithinDays) return false;
    }
    return true;
  });
}
