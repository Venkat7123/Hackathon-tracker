# logic-builder log, 2026-12-01

## 15:43 Read the contract
- I read `shared-context.md` (Logic API, file ownership), `lib/schema.ts`, `package.json`, `tsconfig.json` (it has `resolveJsonModule: true` and `@/*` mapped to the root) and `next.config.ts`.
- `data/mock-hackathons.json` didn't exist yet because the orchestrator was still writing it.

## 15:44 Implemented the lib modules
- `lib/deadline.ts`
  - `todayIST(now)` adds a fixed +05:30 offset. India has no DST, so this is exact and needs no Intl.
  - `resolveToday` and `daysUntil` count calendar days between YYYY-MM-DD dates using UTC midnights.
  - `getBadges` implements the badge rules.
- `lib/sort.ts` provides `getTier`, `isArchived`, `sortHackathons` and `groupByTier`.
- `lib/filters.ts` provides `applyFilters`, plus an exported `EMPTY_FILTERS` for convenience.
- `lib/tracking.ts`
  - It uses `useSyncExternalStore` with a module-level store and a cached snapshot. The snapshot only re-parses when the raw string changes, so its identity stays stable.
  - Tabs stay in sync through the `storage` event.
  - `ready` is a second `useSyncExternalStore` that returns false on the server and during hydration, then true.
  - All storage access is wrapped in try/catch. If a write fails (private mode or full storage), the value is kept in memory for the session.
  - Unknown status values in storage are dropped.
- `lib/data.ts`
  - It statically imports the three JSON files, validates them with Zod, and caches the parsed result per module instance.
  - It exports `isUsingMockData()`.
  - Invalid data throws an error that lists up to 10 issues.
- `scripts/validate.ts`
  - It runs Zod checks first, then the cross-checks: duplicate id, duplicate registrationUrl (case-insensitive, trailing slash ignored), startDate > endDate, and deadline > endDate.
  - The changelog check warns when two entries share a date.
  - `crossCheckHackathons` is exported for tests. `main()` only runs when the file is executed as a script.

## 15:45 Obstacle: a shell edit dropped a backslash
- I used a Python heredoc to patch the entry-point regex, and it collapsed `[\\/]` to `[\/]`. Backslashes would then not have matched on Windows.
- I fixed it with an Edit.

## 15:46 Tests
- `vitest.config.ts` maps the `@` alias to the repo root, runs in the node environment and includes `tests/**/*.test.ts`.
- `tests/fixtures.ts` has a `make()` builder.
- The test files are sort, deadline, filters, validate and data: **49 tests, all passing.**

## 15:47 Checks
- By then the mock file existed, with 17 entries.
- `npm run typecheck` passes.
- `npm run validate` passes. The only warning is that hackathons.json is empty.
- eslint on lib, scripts and tests is clean.

## Decisions
1. **`today` accepts `Date | string`**, a superset of the API's `today?: Date`. A Date is converted to its IST calendar date, and a string is treated as an IST YYYY-MM-DD. This makes tests deterministic and lets server components compute `todayIST()` once and pass it down.
2. **`applyFilters(list, f, today?)`** takes an optional third argument, which `deadlineWithinDays` needs.
3. **The "closed" badge** shows for any status other than open (closed, ended or cancelled) as well as when the deadline has passed. A cancelled event shouldn't look open.
4. **"Updated" is suppressed when "New" is shown**, so a brand-new card doesn't get two badges.
5. **Badge order** is deadline-state first (closed or closes-*), then new or updated.
6. **"New" and "Updated" windows** cover today through today minus 2 days, inclusive.
7. **Tier matching** on `state` is case and whitespace tolerant. Offline events with an unknown state are tier 3.
8. **Sort ties** are broken by name, then id, so the order is deterministic.
9. **`isArchived`** also archives events whose registration deadline has passed (per the orchestrator's note), even when `endDate` is in the future.
10. **The filter state match** is case-insensitive. Online events with a null state are excluded when any state is selected.
11. **The tracking hook has no tests.** Vitest runs in the node environment, and adding jsdom or testing-library would mean new dependencies. Its logic is small and isolated.
