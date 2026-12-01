import { describe, expect, it } from "vitest";
import { crossCheckHackathons } from "@/scripts/validate";
import { make } from "./fixtures";

describe("crossCheckHackathons", () => {
  it("passes a clean list", () => {
    expect(crossCheckHackathons([make(), make()])).toEqual([]);
  });

  it("flags duplicate ids and duplicate registration urls", () => {
    const a = make({ id: "dup-2026", registrationUrl: "https://x.com/r/" });
    const b = make({ id: "dup-2026", registrationUrl: "https://X.com/r" });
    const errors = crossCheckHackathons([a, b]);
    expect(errors.some((e) => e.includes("duplicate id"))).toBe(true);
    expect(errors.some((e) => e.includes("duplicate registrationUrl"))).toBe(true);
  });

  it("flags startDate after endDate and deadline after endDate", () => {
    const errors = crossCheckHackathons([
      make({ startDate: "2026-12-10", endDate: "2026-12-09", registrationDeadline: "2026-12-11" }),
    ]);
    expect(errors).toHaveLength(2);
  });
});
