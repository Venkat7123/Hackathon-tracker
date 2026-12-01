import { describe, expect, it } from "vitest";
import { applyFilters, EMPTY_FILTERS, type Filters } from "@/lib/filters";
import { make, TODAY } from "./fixtures";

const list = [
  make({
    id: "a",
    name: "Smart India Hackathon",
    organizer: "MoE",
    mode: "hybrid",
    state: "Tamil Nadu",
    city: "Chennai",
    themes: ["GovTech"],
    type: "hackathon",
    fee: { amount: 0, currency: "INR", perTeam: null, notes: null },
    registrationDeadline: "2026-12-03",
  }),
  make({
    id: "b",
    name: "CodeSprint",
    organizer: "Acme Corp",
    mode: "online",
    type: "coding-contest",
    themes: ["Algorithms"],
    fee: { amount: 500, currency: "INR", perTeam: true, notes: null },
    registrationDeadline: "2026-12-20",
  }),
  make({
    id: "c",
    name: "Idea Fest",
    organizer: "IIT Bombay",
    mode: "offline",
    state: "Maharashtra",
    city: "Mumbai",
    type: "ideathon",
    themes: ["Climate", "AI"],
    fee: { amount: null, currency: "INR", perTeam: null, notes: null },
    registrationDeadline: null,
  }),
];

const run = (f: Partial<Filters>) => applyFilters(list, { ...EMPTY_FILTERS, ...f }, TODAY).map((h) => h.id);

describe("applyFilters", () => {
  it("empty filters return everything", () => {
    expect(run({})).toEqual(["a", "b", "c"]);
  });

  it("query matches name, organizer, city and themes case-insensitively", () => {
    expect(run({ query: "smart" })).toEqual(["a"]);
    expect(run({ query: "ACME" })).toEqual(["b"]);
    expect(run({ query: "mumbai" })).toEqual(["c"]);
    expect(run({ query: "  climate " })).toEqual(["c"]);
    expect(run({ query: "nothing-matches" })).toEqual([]);
  });

  it("filters by modes and types", () => {
    expect(run({ modes: ["online", "hybrid"] })).toEqual(["a", "b"]);
    expect(run({ types: ["ideathon"] })).toEqual(["c"]);
  });

  it("fee: free is amount 0, paid is amount > 0, unknown matches neither", () => {
    expect(run({ fee: "free" })).toEqual(["a"]);
    expect(run({ fee: "paid" })).toEqual(["b"]);
  });

  it("filters by state case-insensitively; online events with no state are excluded", () => {
    expect(run({ states: ["tamil nadu"] })).toEqual(["a"]);
    expect(run({ states: ["Tamil Nadu", "Maharashtra"] })).toEqual(["a", "c"]);
  });

  it("deadlineWithinDays keeps deadlines from today to today+N and drops missing deadlines", () => {
    expect(run({ deadlineWithinDays: 7 })).toEqual(["a"]);
    expect(run({ deadlineWithinDays: 30 })).toEqual(["a", "b"]);
    expect(run({ deadlineWithinDays: 1 })).toEqual([]);
  });

  it("combines filters with AND", () => {
    expect(run({ modes: ["online"], fee: "free" })).toEqual([]);
  });
});
