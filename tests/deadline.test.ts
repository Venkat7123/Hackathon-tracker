import { describe, expect, it } from "vitest";
import { daysUntil, getBadges, todayIST } from "@/lib/deadline";
import type { ChangelogEntry } from "@/lib/schema";
import { make, TODAY } from "./fixtures";

describe("todayIST", () => {
  it("rolls over at IST midnight, not UTC midnight", () => {
    expect(todayIST(new Date("2026-11-30T18:29:59Z"))).toBe("2026-11-30");
    expect(todayIST(new Date("2026-11-30T18:30:00Z"))).toBe("2026-12-01");
    expect(todayIST(new Date("2026-11-30T19:00:00Z"))).toBe("2026-12-01");
  });

  it("handles year boundary", () => {
    expect(todayIST(new Date("2026-12-31T20:00:00Z"))).toBe("2027-01-01");
  });

  it("defaults to now", () => {
    expect(todayIST()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("daysUntil", () => {
  it("counts calendar days", () => {
    expect(daysUntil(TODAY, TODAY)).toBe(0);
    expect(daysUntil("2026-12-02", TODAY)).toBe(1);
    expect(daysUntil("2026-11-30", TODAY)).toBe(-1);
    expect(daysUntil("2027-01-01", TODAY)).toBe(31);
  });

  it("uses the IST date of a Date input", () => {
    // 19:00Z on Nov 30 is Dec 1 in IST, so Dec 1 is today
    expect(daysUntil("2026-12-01", new Date("2026-11-30T19:00:00Z"))).toBe(0);
  });
});

const noChangelog: ChangelogEntry[] = [];
const kinds = (b: { kind: string }[]) => b.map((x) => x.kind);

describe("getBadges", () => {
  it("closes-today when deadline is today", () => {
    const b = getBadges(make({ registrationDeadline: TODAY }), noChangelog, TODAY);
    expect(b).toContainEqual({ kind: "closes-today", label: "Closes today" });
  });

  it("closes-3d for 1 to 3 days", () => {
    expect(getBadges(make({ registrationDeadline: "2026-12-02" }), noChangelog, TODAY)).toContainEqual({
      kind: "closes-3d",
      label: "1 day left",
    });
    expect(getBadges(make({ registrationDeadline: "2026-12-04" }), noChangelog, TODAY)).toContainEqual({
      kind: "closes-3d",
      label: "3 days left",
    });
  });

  it("closes-7d for 4 to 7 days", () => {
    expect(getBadges(make({ registrationDeadline: "2026-12-05" }), noChangelog, TODAY)).toContainEqual({
      kind: "closes-7d",
      label: "4 days left",
    });
    expect(kinds(getBadges(make({ registrationDeadline: "2026-12-08" }), noChangelog, TODAY))).toContain("closes-7d");
  });

  it("no urgency badge beyond 7 days or with a missing deadline", () => {
    expect(getBadges(make({ registrationDeadline: "2026-12-09" }), noChangelog, TODAY)).toEqual([]);
    expect(getBadges(make({ registrationDeadline: null }), noChangelog, TODAY)).toEqual([]);
  });

  it("closed when the deadline has passed", () => {
    expect(getBadges(make({ registrationDeadline: "2026-11-30" }), noChangelog, TODAY)).toEqual([
      { kind: "closed", label: "Registration closed" },
    ]);
  });

  it("closed when status is not open, even with a future deadline", () => {
    expect(kinds(getBadges(make({ status: "closed", registrationDeadline: TODAY }), noChangelog, TODAY))).toEqual([
      "closed",
    ]);
  });

  it("new when firstSeen is within the last 2 days", () => {
    const fresh = make({ firstSeen: "2026-11-29", lastUpdated: "2026-11-29" });
    expect(getBadges(fresh, noChangelog, TODAY)).toContainEqual({ kind: "new", label: "New" });
    const old = make({ firstSeen: "2026-11-28", lastUpdated: "2026-11-28" });
    expect(kinds(getBadges(old, noChangelog, TODAY))).not.toContain("new");
  });

  it("updated when id is in the latest changelog entry", () => {
    const h = make({ id: "foo-hack-2026" });
    const changelog: ChangelogEntry[] = [
      { date: "2026-12-01", added: [], updated: ["foo-hack-2026"], closed: [], notes: null },
      { date: "2026-11-20", added: [], updated: [], closed: [], notes: null },
    ];
    expect(getBadges(h, changelog, TODAY)).toContainEqual({ kind: "updated", label: "Updated" });
  });

  it("not updated when id is only in an older changelog entry", () => {
    const h = make({ id: "bar-hack-2026" });
    const changelog: ChangelogEntry[] = [
      { date: "2026-11-20", added: [], updated: ["bar-hack-2026"], closed: [], notes: null },
      { date: "2026-12-01", added: [], updated: [], closed: [], notes: null },
    ];
    expect(kinds(getBadges(h, changelog, TODAY))).not.toContain("updated");
  });

  it("updated when lastUpdated is recent and differs from firstSeen", () => {
    const h = make({ firstSeen: "2026-11-01", lastUpdated: "2026-11-30" });
    expect(kinds(getBadges(h, noChangelog, TODAY))).toContain("updated");
    const stale = make({ firstSeen: "2026-11-01", lastUpdated: "2026-11-20" });
    expect(kinds(getBadges(stale, noChangelog, TODAY))).not.toContain("updated");
  });

  it("events from the initial seed (earliest changelog entry) are not new", () => {
    const seeded = make({ id: "seed-hack-2026", firstSeen: TODAY, lastUpdated: TODAY });
    const later = make({ id: "later-hack-2026", firstSeen: TODAY, lastUpdated: TODAY });
    const changelog: ChangelogEntry[] = [
      { date: "2026-12-01", added: ["later-hack-2026"], updated: [], closed: [], notes: null },
      { date: "2026-11-30", added: ["seed-hack-2026"], updated: [], closed: [], notes: "Initial seed" },
    ];
    expect(kinds(getBadges(seeded, changelog, TODAY))).not.toContain("new");
    expect(kinds(getBadges(later, changelog, TODAY))).toContain("new");
  });

  it("new suppresses updated", () => {
    const h = make({ firstSeen: "2026-11-30", lastUpdated: "2026-12-01" });
    expect(kinds(getBadges(h, noChangelog, TODAY))).toEqual(["new"]);
  });

  it("orders deadline badge before new", () => {
    const h = make({ registrationDeadline: TODAY, firstSeen: TODAY, lastUpdated: TODAY });
    expect(kinds(getBadges(h, noChangelog, TODAY))).toEqual(["closes-today", "new"]);
  });
});
