/**
 * Merges researcher output (data/staging/*.json) into data/hackathons.json and
 * appends today's entry to data/changelog.json.
 *
 *   npm run merge                # merge, write files, keep staging
 *   npm run merge -- --dry-run   # print what would change, write nothing
 *   npm run merge -- --clean     # merge, then delete the staging files
 *
 * Rules:
 * - Match an incoming event to an existing one by id, then normalised registration URL,
 *   then normalised name + organiser.
 * - Existing match with changed fields  -> update, keep id + firstSeen, bump lastUpdated.
 * - Existing match with no changes      -> only bump lastVerified.
 * - No match                            -> add (firstSeen = lastUpdated = lastVerified = today).
 * - Existing events are never deleted. Open events whose deadline (or end date) has passed
 *   are marked "closed".
 * - Duplicates inside staging (same event found by two researchers) are collapsed; the record
 *   with more non-null fields wins.
 */
import { existsSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Changelog, HackathonList, type ChangelogEntry, type Hackathon } from "../lib/schema";
import { todayIST } from "../lib/deadline";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const DATA = join(root, "data/hackathons.json");
const CHANGELOG = join(root, "data/changelog.json");
const STAGING = join(root, "data/staging");

const dryRun = process.argv.includes("--dry-run");
const clean = process.argv.includes("--clean");
const today = todayIST();

export function normUrl(u: string): string {
  try {
    const url = new URL(u);
    for (const k of [...url.searchParams.keys()]) if (/^(utm_|ref$|source$|fbclid|gclid)/i.test(k)) url.searchParams.delete(k);
    const path = url.pathname.replace(/\/+$/, "");
    return `${url.hostname.replace(/^www\./, "").toLowerCase()}${path.toLowerCase()}${url.search}`;
  } catch {
    return u.trim().toLowerCase();
  }
}

export function normName(h: Pick<Hackathon, "name" | "organizer">): string {
  const n = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/\b(19|20)\d{2}\b/g, "").trim();
  return `${n(h.name)}|${n(h.organizer)}`;
}

const META = new Set(["firstSeen", "lastUpdated", "lastVerified", "id"]);

function contentKey(h: Hackathon): string {
  return JSON.stringify(Object.entries(h).filter(([k]) => !META.has(k)).sort(([a], [b]) => a.localeCompare(b)));
}

function filled(h: Hackathon): number {
  return Object.values(h).filter((v) => v !== null && !(Array.isArray(v) && v.length === 0)).length + Object.values(h.fee).filter((v) => v !== null).length;
}

function readList(file: string): Hackathon[] {
  const parsed = HackathonList.safeParse(JSON.parse(readFileSync(file, "utf8")));
  if (!parsed.success) {
    const issues = parsed.error.issues.slice(0, 8).map((i) => `  [${i.path.join(".")}] ${i.message}`).join("\n");
    throw new Error(`${file} is invalid:\n${issues}`);
  }
  return parsed.data;
}

function main() {
  const existing = readList(DATA);
  const stagingFiles = existsSync(STAGING) ? readdirSync(STAGING).filter((f) => f.endsWith(".json")).map((f) => join(STAGING, f)) : [];
  if (stagingFiles.length === 0) console.log("No staging files found in data/staging/. Only deadline closing will run.");

  // 1. Collapse duplicates inside staging.
  const incoming: Hackathon[] = [];
  for (const file of stagingFiles) {
    for (const h of readList(file)) {
      const dup = incoming.findIndex((x) => x.id === h.id || normUrl(x.registrationUrl) === normUrl(h.registrationUrl) || normName(x) === normName(h));
      if (dup === -1) incoming.push(h);
      else {
        console.log(`  staging duplicate: ${h.id} (${file.split(/[\\/]/).pop()}) ~ ${incoming[dup].id}`);
        if (filled(h) > filled(incoming[dup])) incoming[dup] = { ...h, id: incoming[dup].id };
      }
    }
  }

  // 2. Merge into existing.
  const out = existing.map((h) => ({ ...h }));
  const added: string[] = [];
  const updated: string[] = [];
  for (const h of incoming) {
    const i = out.findIndex((x) => x.id === h.id || normUrl(x.registrationUrl) === normUrl(h.registrationUrl) || normName(x) === normName(h));
    if (i === -1) {
      out.push({ ...h, firstSeen: today, lastUpdated: today, lastVerified: today });
      added.push(h.id);
    } else {
      const prev = out[i];
      const next: Hackathon = { ...h, id: prev.id, firstSeen: prev.firstSeen, lastUpdated: prev.lastUpdated, lastVerified: today };
      if (contentKey(next) !== contentKey(prev)) {
        next.lastUpdated = today;
        updated.push(prev.id);
      }
      out[i] = next;
    }
  }

  // 3. Close open events whose registration (or the event itself) is over.
  const closed: string[] = [];
  for (const h of out) {
    if (h.status !== "open") continue;
    const over = (h.registrationDeadline && h.registrationDeadline < today) || (h.endDate && h.endDate < today);
    if (over) {
      h.status = h.endDate && h.endDate < today ? "ended" : "closed";
      h.lastUpdated = today;
      closed.push(h.id);
    }
  }

  out.sort((a, b) => a.id.localeCompare(b.id));
  HackathonList.parse(out);

  console.log(`\nMerge for ${today}: ${added.length} added, ${updated.length} updated, ${closed.length} closed, ${out.length} total.`);
  if (added.length) console.log(`  + ${added.join("\n  + ")}`);
  if (updated.length) console.log(`  ~ ${updated.join("\n  ~ ")}`);
  if (closed.length) console.log(`  x ${closed.join("\n  x ")}`);

  if (dryRun) {
    console.log("\n--dry-run: nothing written.");
    return;
  }

  writeFileSync(DATA, JSON.stringify(out, null, 2) + "\n");

  const changelog: ChangelogEntry[] = Changelog.parse(JSON.parse(readFileSync(CHANGELOG, "utf8")));
  const todays = changelog.find((c) => c.date === today);
  if (todays) {
    const uniq = (a: string[], b: string[]) => [...new Set([...a, ...b])];
    todays.added = uniq(todays.added, added);
    todays.updated = uniq(todays.updated, updated).filter((id) => !todays.added.includes(id));
    todays.closed = uniq(todays.closed, closed);
  } else {
    changelog.push({ date: today, added, updated, closed, notes: `${stagingFiles.length} staging file(s) merged` });
  }
  writeFileSync(CHANGELOG, JSON.stringify(changelog, null, 2) + "\n");

  if (clean) for (const f of stagingFiles) unlinkSync(f);
  console.log(`Wrote data/hackathons.json and data/changelog.json${clean ? ", removed staging files" : ""}.`);
}

main();
