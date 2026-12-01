import { describe, expect, it } from "vitest";
import { getAllHackathons, getChangelog, isUsingMockData } from "@/lib/data";
import realJson from "@/data/hackathons.json";
import { groupByTier } from "@/lib/sort";

describe("lib/data", () => {
  it("falls back to mock data while hackathons.json is empty (or USE_MOCK_DATA=1)", () => {
    const expectMock = (realJson as unknown[]).length === 0 || process.env.USE_MOCK_DATA === "1";
    expect(isUsingMockData()).toBe(expectMock);
    const all = getAllHackathons();
    expect(Array.isArray(all)).toBe(true);
    if (expectMock) expect(all.length).toBeGreaterThan(0);
  });

  it("loaded data has unique ids and groups without throwing", () => {
    const all = getAllHackathons();
    expect(new Set(all.map((h) => h.id)).size).toBe(all.length);
    const g = groupByTier(all, "2026-12-01");
    expect(Object.keys(g)).toEqual(["1", "2", "3"]);
  });

  it("parses the changelog", () => {
    expect(Array.isArray(getChangelog())).toBe(true);
  });
});
