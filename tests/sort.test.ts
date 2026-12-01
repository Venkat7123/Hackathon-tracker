import { describe, expect, it } from "vitest";
import { getTier, groupByTier, isArchived, sortHackathons } from "@/lib/sort";
import { make, TODAY } from "./fixtures";

describe("getTier", () => {
  it("Tamil Nadu hybrid is tier 1", () => {
    expect(getTier(make({ mode: "hybrid", state: "Tamil Nadu", city: "Chennai" }))).toBe(1);
  });

  it("Tamil Nadu offline is tier 1 (state match is case/space tolerant)", () => {
    expect(getTier(make({ mode: "offline", state: " tamil nadu " }))).toBe(1);
  });

  it("online event organised from Tamil Nadu is tier 2", () => {
    expect(getTier(make({ mode: "online", state: "Tamil Nadu", city: "Coimbatore", organizer: "PSG Tech" }))).toBe(2);
  });

  it("online event with no state is tier 2", () => {
    expect(getTier(make({ mode: "online", state: null }))).toBe(2);
  });

  it("Karnataka offline is tier 3", () => {
    expect(getTier(make({ mode: "offline", state: "Karnataka", city: "Bengaluru" }))).toBe(3);
  });

  it("offline with unknown state is tier 3", () => {
    expect(getTier(make({ mode: "offline", state: null }))).toBe(3);
  });
});

describe("sortHackathons", () => {
  it("orders by tier first", () => {
    const t3 = make({ id: "t3", mode: "offline", state: "Kerala", registrationDeadline: "2026-12-02" });
    const t2 = make({ id: "t2", mode: "online", registrationDeadline: "2026-12-03" });
    const t1 = make({ id: "t1", mode: "hybrid", state: "Tamil Nadu", registrationDeadline: "2026-12-30" });
    expect(sortHackathons([t3, t2, t1]).map((h) => h.id)).toEqual(["t1", "t2", "t3"]);
  });

  it("within a tier: deadline asc, startDate fallback, missing both goes last", () => {
    const late = make({ id: "late", registrationDeadline: "2026-12-20" });
    const early = make({ id: "early", registrationDeadline: "2026-12-05" });
    const startOnly = make({ id: "start-only", registrationDeadline: null, startDate: "2026-12-10" });
    const none = make({ id: "none", registrationDeadline: null, startDate: null });
    expect(sortHackathons([none, late, startOnly, early]).map((h) => h.id)).toEqual([
      "early",
      "start-only",
      "late",
      "none",
    ]);
  });

  it("does not mutate the input", () => {
    const list = [make({ registrationDeadline: "2026-12-20" }), make({ registrationDeadline: "2026-12-05" })];
    const copy = [...list];
    sortHackathons(list);
    expect(list).toEqual(copy);
  });
});

describe("isArchived", () => {
  it("open future event is active", () => {
    expect(isArchived(make(), TODAY)).toBe(false);
  });

  it.each(["closed", "ended", "cancelled"] as const)("status %s is archived", (status) => {
    expect(isArchived(make({ status }), TODAY)).toBe(true);
  });

  it("expired event (endDate before today) is archived", () => {
    expect(
      isArchived(make({ registrationDeadline: null, startDate: "2026-11-20", endDate: "2026-11-30" }), TODAY),
    ).toBe(true);
  });

  it("deadline passed but event not ended is archived", () => {
    expect(isArchived(make({ registrationDeadline: "2026-11-30", endDate: "2026-12-10" }), TODAY)).toBe(true);
  });

  it("deadline today and endDate today are still active", () => {
    expect(isArchived(make({ registrationDeadline: TODAY, endDate: TODAY }), TODAY)).toBe(false);
  });

  it("missing deadline and dates is active", () => {
    expect(isArchived(make({ registrationDeadline: null, startDate: null, endDate: null }), TODAY)).toBe(false);
  });

  it("accepts a Date and uses the IST calendar date", () => {
    const h = make({ registrationDeadline: "2026-11-30", endDate: "2026-11-30" });
    // 2026-11-30T17:00Z is 22:30 IST on Nov 30, still active
    expect(isArchived(h, new Date("2026-11-30T17:00:00Z"))).toBe(false);
    // 2026-11-30T19:00Z is 00:30 IST on Dec 1, now archived
    expect(isArchived(h, new Date("2026-11-30T19:00:00Z"))).toBe(true);
  });
});

describe("groupByTier", () => {
  it("keeps only active events, grouped and sorted", () => {
    const a = make({ id: "tn-b", mode: "offline", state: "Tamil Nadu", registrationDeadline: "2026-12-15" });
    const b = make({ id: "tn-a", mode: "hybrid", state: "Tamil Nadu", registrationDeadline: "2026-12-04" });
    const c = make({ id: "online", mode: "online" });
    const d = make({ id: "ka", mode: "offline", state: "Karnataka" });
    const gone = make({ id: "gone", mode: "online", status: "ended" });
    const expired = make({ id: "expired", mode: "offline", state: "Tamil Nadu", endDate: "2026-11-01" });
    const g = groupByTier([a, b, c, d, gone, expired], TODAY);
    expect(g[1].map((h) => h.id)).toEqual(["tn-a", "tn-b"]);
    expect(g[2].map((h) => h.id)).toEqual(["online"]);
    expect(g[3].map((h) => h.id)).toEqual(["ka"]);
  });
});
