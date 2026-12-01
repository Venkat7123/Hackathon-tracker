import { Changelog, HackathonList, type ChangelogEntry, type Hackathon } from "@/lib/schema";
import hackathonsJson from "@/data/hackathons.json";
import mockHackathonsJson from "@/data/mock-hackathons.json";
import changelogJson from "@/data/changelog.json";

function formatIssues(file: string, error: { issues: { path: (string | number)[]; message: string }[] }): string {
  const lines = error.issues.slice(0, 10).map((i) => `  - [${i.path.join(".")}] ${i.message}`);
  return `Invalid ${file}:\n${lines.join("\n")}`;
}

function parseHackathons(raw: unknown, file: string): Hackathon[] {
  const result = HackathonList.safeParse(raw);
  if (!result.success) throw new Error(formatIssues(file, result.error));
  return result.data;
}

let realCache: Hackathon[] | undefined;
let mockCache: Hackathon[] | undefined;
let changelogCache: ChangelogEntry[] | undefined;

function realHackathons(): Hackathon[] {
  return (realCache ??= parseHackathons(hackathonsJson, "data/hackathons.json"));
}

/**
 * True when the UI is showing mock data: either USE_MOCK_DATA=1 is set,
 * or data/hackathons.json is still empty.
 */
export function isUsingMockData(): boolean {
  return process.env.USE_MOCK_DATA === "1" || realHackathons().length === 0;
}

/** All hackathons (validated). Falls back to data/mock-hackathons.json, see isUsingMockData(). */
export function getAllHackathons(): Hackathon[] {
  if (isUsingMockData()) {
    return (mockCache ??= parseHackathons(mockHackathonsJson, "data/mock-hackathons.json"));
  }
  return realHackathons();
}

/** All changelog entries (validated), in file order. */
export function getChangelog(): ChangelogEntry[] {
  if (!changelogCache) {
    const result = Changelog.safeParse(changelogJson);
    if (!result.success) throw new Error(formatIssues("data/changelog.json", result.error));
    changelogCache = result.data;
  }
  return changelogCache;
}
