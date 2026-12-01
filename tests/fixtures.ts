import type { Hackathon } from "@/lib/schema";

let counter = 0;

/** Builds a valid open Hackathon; override only what a test cares about. */
export function make(overrides: Partial<Hackathon> = {}): Hackathon {
  counter += 1;
  const id = overrides.id ?? `test-event-${counter}`;
  return {
    id,
    name: `Event ${counter}`,
    organizer: "Test Org",
    type: "hackathon",
    mode: "online",
    state: null,
    city: null,
    venue: null,
    fee: { amount: 0, currency: "INR", perTeam: null, notes: null },
    teamSize: "1-4",
    eligibility: null,
    registrationDeadline: "2026-12-20",
    startDate: "2026-12-25",
    endDate: "2026-12-26",
    prizes: null,
    themes: [],
    registrationUrl: `https://example.com/${id}`,
    sourceUrl: `https://example.com/${id}`,
    source: "other",
    firstSeen: "2026-11-01",
    lastUpdated: "2026-11-01",
    lastVerified: "2026-11-01",
    status: "open",
    ...overrides,
  };
}

export const TODAY = "2026-12-01";
