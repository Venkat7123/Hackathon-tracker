import { z } from "zod";

/** ISO date "YYYY-MM-DD" (Indian events are date-level; we don't track times). */
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "expected YYYY-MM-DD");

export const EventType = z.enum(["hackathon", "ideathon", "coding-contest", "design-sprint"]);
export const Mode = z.enum(["offline", "hybrid", "online"]);
export const Status = z.enum(["open", "closed", "ended", "cancelled"]);

export const Fee = z.object({
  /** 0 = free. null = unknown (never guess). */
  amount: z.number().nonnegative().nullable(),
  currency: z.literal("INR").default("INR"),
  perTeam: z.boolean().nullable(),
  notes: z.string().nullable(),
});

export const Hackathon = z.object({
  /** stable slug: organizer-name-year, lowercase, hyphenated */
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "id must be a lowercase hyphen slug"),
  name: z.string().min(2),
  organizer: z.string().min(2),
  type: EventType,
  mode: Mode,
  /** Indian state/UT of the physical venue. null for purely online events. */
  state: z.string().nullable(),
  city: z.string().nullable(),
  venue: z.string().nullable(),
  fee: Fee,
  /** e.g. "1–4" */
  teamSize: z.string().nullable(),
  eligibility: z.string().nullable(),
  registrationDeadline: isoDate.nullable(),
  startDate: isoDate.nullable(),
  endDate: isoDate.nullable(),
  /** human readable, e.g. "₹5,00,000 pool" */
  prizes: z.string().nullable(),
  themes: z.array(z.string()),
  registrationUrl: z.string().url(),
  sourceUrl: z.string().url(),
  /** platform it was found on: unstop | devfolio | hackerearth | hack2skill | devpost | mlh | reskill | college | govt | corporate | other */
  source: z.string(),
  firstSeen: isoDate,
  lastUpdated: isoDate,
  lastVerified: isoDate,
  status: Status,
});

export const HackathonList = z.array(Hackathon);

export const ChangelogEntry = z.object({
  date: isoDate,
  added: z.array(z.string()),
  updated: z.array(z.string()),
  closed: z.array(z.string()),
  notes: z.string().nullable(),
});
export const Changelog = z.array(ChangelogEntry);

export type Hackathon = z.infer<typeof Hackathon>;
export type EventType = z.infer<typeof EventType>;
export type Mode = z.infer<typeof Mode>;
export type Status = z.infer<typeof Status>;
export type ChangelogEntry = z.infer<typeof ChangelogEntry>;
