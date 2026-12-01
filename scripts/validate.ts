/**
 * Validates data/*.json against lib/schema.ts plus cross-record checks.
 * Usage: npm run validate   (exits 1 if any error is found)
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { ZodError } from "zod";
import { Changelog, HackathonList, type Hackathon } from "../lib/schema";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

type Report = { file: string; errors: string[]; warnings: string[]; count: number | null };

function readJson(file: string, report: Report): unknown | undefined {
  try {
    return JSON.parse(readFileSync(join(root, file), "utf8"));
  } catch (e) {
    report.errors.push(`cannot read/parse JSON: ${(e as Error).message}`);
    return undefined;
  }
}

function zodErrors(error: ZodError, label: (index: number | string) => string): string[] {
  return error.issues.map((i) => {
    const [first, ...rest] = i.path;
    const where = first === undefined ? "(root)" : `${label(first)}${rest.length ? "." + rest.join(".") : ""}`;
    return `${where}: ${i.message}`;
  });
}

export function crossCheckHackathons(list: Hackathon[]): string[] {
  const errors: string[] = [];
  const ids = new Map<string, number>();
  const urls = new Map<string, string>();

  list.forEach((h, i) => {
    const prev = ids.get(h.id);
    if (prev !== undefined) errors.push(`[${i}] ${h.id}: duplicate id (also at index ${prev})`);
    else ids.set(h.id, i);

    const url = h.registrationUrl.trim().replace(/\/+$/, "").toLowerCase();
    const prevUrl = urls.get(url);
    if (prevUrl !== undefined) errors.push(`[${i}] ${h.id}: duplicate registrationUrl (also used by ${prevUrl})`);
    else urls.set(url, h.id);

    if (h.startDate && h.endDate && h.startDate > h.endDate) {
      errors.push(`[${i}] ${h.id}: startDate ${h.startDate} is after endDate ${h.endDate}`);
    }
    if (h.registrationDeadline && h.endDate && h.registrationDeadline > h.endDate) {
      errors.push(`[${i}] ${h.id}: registrationDeadline ${h.registrationDeadline} is after endDate ${h.endDate}`);
    }
  });
  return errors;
}

function validateHackathons(file: string, optional: boolean): Report | null {
  const report: Report = { file, errors: [], warnings: [], count: null };
  if (!existsSync(join(root, file))) {
    if (optional) return null;
    report.errors.push("file not found");
    return report;
  }
  const raw = readJson(file, report);
  if (raw === undefined) return report;

  const parsed = HackathonList.safeParse(raw);
  if (!parsed.success) {
    const arr = Array.isArray(raw) ? (raw as { id?: unknown }[]) : [];
    report.errors.push(
      ...zodErrors(parsed.error, (i) => {
        const id = typeof i === "number" ? arr[i]?.id : undefined;
        return typeof id === "string" ? `[${i}] ${id}` : `[${i}]`;
      }),
    );
    return report;
  }
  report.count = parsed.data.length;
  report.errors.push(...crossCheckHackathons(parsed.data));
  if (parsed.data.length === 0) report.warnings.push("no events (empty array)");
  return report;
}

function validateChangelog(file: string): Report {
  const report: Report = { file, errors: [], warnings: [], count: null };
  if (!existsSync(join(root, file))) {
    report.errors.push("file not found");
    return report;
  }
  const raw = readJson(file, report);
  if (raw === undefined) return report;
  const parsed = Changelog.safeParse(raw);
  if (!parsed.success) {
    report.errors.push(...zodErrors(parsed.error, (i) => `[${i}]`));
    return report;
  }
  report.count = parsed.data.length;
  const dates = new Set<string>();
  for (const entry of parsed.data) {
    if (dates.has(entry.date)) report.warnings.push(`multiple entries for ${entry.date}`);
    dates.add(entry.date);
  }
  return report;
}

function main() {
  const reports = [
    validateHackathons("data/hackathons.json", false),
    validateHackathons("data/mock-hackathons.json", true),
    validateChangelog("data/changelog.json"),
  ].filter((r): r is Report => r !== null);

  let errorCount = 0;
  for (const r of reports) {
    const status = r.errors.length ? "FAIL" : "ok";
    const count = r.count === null ? "" : ` (${r.count} ${r.count === 1 ? "entry" : "entries"})`;
    console.log(`${status.padEnd(4)} ${r.file}${count}`);
    for (const e of r.errors) console.log(`     error: ${e}`);
    for (const w of r.warnings) console.log(`     warning: ${w}`);
    errorCount += r.errors.length;
  }
  console.log(errorCount ? `\n${errorCount} error(s) found.` : "\nAll data files are valid.");
  process.exit(errorCount ? 1 : 0);
}

// Run only when executed as a script (tests import crossCheckHackathons without side effects).
if (/scripts[\\/]validate\.ts$/.test(process.argv[1] ?? "")) main();
