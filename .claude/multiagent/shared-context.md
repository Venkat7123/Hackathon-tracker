# Shared Context: Hackathon Tracker (read this FIRST)

Every agent reads this file before starting work and appends a handoff note at the bottom when it finishes.
The orchestrator (main Claude session) owns this file's top sections. Agents only append to **Status board** and **Handoffs**.

## Product in one paragraph
A Next.js web app listing hackathons, ideathons and coding contests across India. Each card shows the name, organizer, mode, fee, dates, location, prizes and a registration link. The user is a student in Tamil Nadu who tracks events personally (status stored in localStorage). A Claude cloud scheduled task updates `data/hackathons.json` every day and pushes to GitHub, and Vercel redeploys the site.

## Priority order (non-negotiable)
1. **Tier 1:** Tamil Nadu events that are offline or hybrid (`state === "Tamil Nadu"` and mode is offline or hybrid)
2. **Tier 2:** online events, India-wide, wherever the organizer is based
3. **Tier 3:** offline or hybrid events outside Tamil Nadu

Within a tier, sort by `registrationDeadline` ascending. If that's missing, use `startDate`. If both are missing, the event goes last.
Events with status closed, ended or cancelled, or a past `endDate`, go to the **Archived** page and not the main list.

## Data contract
- The schema is `lib/schema.ts` (Zod). **Do not change it without noting it in Handoffs.** Import types from `@/lib/schema`.
- The data lives in `data/hackathons.json` (an array of `Hackathon`) and `data/changelog.json` (an array of `ChangelogEntry`).
- Dates are `YYYY-MM-DD`. Unknown values are `null`; never guess. A fee `amount` of 0 means free.
- `id` is a lowercase hyphen slug: organizer-name-year.

## Stack and conventions
- Next.js 16.4 (App Router, Turbopack), React 19.3, Tailwind v4, TypeScript, Zod 3, Vitest 3, tsx.
- **Next 16 has breaking changes.** Read `node_modules/next/dist/docs/` before using any Next API you aren't sure of. `next.config.ts` has `cacheComponents: true`.
- Path alias `@/*` maps to the repo root.
- Pure logic goes in `lib/` with no React imports, except `lib/tracking.ts`, which is a hook.
- Deploy target is Vercel, built natively (no `output: 'export'`).
- Windows plus a OneDrive folder: use forward slashes in scripts and don't rely on symlinks.

## File ownership (avoid collisions)
| Agent | Owns (may create/edit) | Must not touch |
|---|---|---|
| orchestrator | `lib/schema.ts`, `.claude/*.md`, `.claude/builds/`, `.claude/agents/`, `package.json`, configs | — |
| data-researcher | `data/hackathons.json`, `data/changelog.json` | code files |
| logic-builder | `lib/sort.ts`, `lib/deadline.ts`, `lib/tracking.ts`, `lib/filters.ts`, `lib/data.ts`, `scripts/validate.ts`, `tests/**`, `vitest.config.ts` | `app/`, `components/`, `data/` |
| ui-builder | `.claude/multiagent/design-plan.md`, `app/**`, `components/**`, `public/**` | `lib/` (request changes via Handoffs), `data/` |

To ask another agent for a change, write it under **Handoffs** as `REQUEST → <agent>: ...`.

## Logic API (logic-builder implements; ui-builder codes against it)
```ts
// lib/data.ts
getAllHackathons(): Hackathon[]        // parsed + validated from data/hackathons.json
getChangelog(): ChangelogEntry[]
// lib/sort.ts
type Tier = 1 | 2 | 3
getTier(h: Hackathon): Tier
isArchived(h: Hackathon, today?: Date): boolean
sortHackathons(list: Hackathon[]): Hackathon[]           // tier, then deadline
groupByTier(list: Hackathon[], today?: Date): Record<Tier, Hackathon[]>   // active only, sorted
// lib/deadline.ts
type Badge = { kind: "closes-today" | "closes-3d" | "closes-7d" | "new" | "updated" | "closed"; label: string }
daysUntil(isoDate: string, today?: Date): number
getBadges(h: Hackathon, changelog: ChangelogEntry[], today?: Date): Badge[]
// lib/filters.ts
type Filters = { query: string; modes: Mode[]; types: EventType[]; fee: "any" | "free" | "paid"; states: string[]; deadlineWithinDays: number | null }
applyFilters(list: Hackathon[], f: Filters): Hackathon[]
// lib/tracking.ts  ("use client")
type TrackStatus = "interested" | "registered" | "submitted" | "not-going"
useTracking(): { statuses: Record<string, TrackStatus>; setStatus(id: string, s: TrackStatus | null): void; ready: boolean }
```
"Today" means the Asia/Kolkata calendar date.

## Design direction (ui-builder)
- Light, vibrant, industry-grade, with no "AI look". The user chose **warm editorial with a saffron accent**, plus green for open and red for urgent deadlines.
- Follow the frontend-design skill: `C:/Users/admin/.claude/plugins/marketplaces/claude-plugins-official/plugins/frontend-design/skills/frontend-design/SKILL.md`
- Banned tells: cream #F4F1EA background with a terracotta accent; ALL-CAPS eyebrow labels; meta joined with " · "; monospace for small labels; "→" appended to buttons; identical cards with the same shadow; fade-in on every section; purple gradients, glassmorphism and sparkle emoji.
- **The design plan must be approved by the user before UI code is written.**

## Logs
Each agent writes its own log to `.claude/multiagent/logs/YYYY-MM-DD-<agent>.md`. Record what it did, the problems it hit and the decisions it made, with timestamps.

## Status board
| Agent | State | Updated |
|---|---|---|
| data-researcher (x3: tn, online, rest) | done: 17 + 13 + 23 = 53 events merged into data/hackathons.json | 2026-12-01 |
| logic-builder | done: API implemented, 49 tests green, typecheck green | 2026-12-01 |
| ui-builder | UI v5 approved by the user (Builds 002–007, done by orchestrator) | 2026-12-01 |

## Handoffs
<!-- append below: ### <agent> · <date> -->

### logic-builder · 2026-12-01
- **Done:** `lib/deadline.ts`, `lib/sort.ts`, `lib/filters.ts`, `lib/data.ts`, `lib/tracking.ts`, `scripts/validate.ts`, `vitest.config.ts`, `tests/*`.
  - `npm test` passes: 49 tests.
  - `npm run typecheck` and `npm run validate` both pass.
- **API additions (supersets, nothing removed):**
  - Every `today?` parameter accepts `Date | string`. A Date is converted to its IST date, and a string is used as an IST `YYYY-MM-DD`.
  - New helper `todayIST(now?)` in `lib/deadline.ts`. Compute it once in the server component and pass it down, so all cards agree on "today".
  - `applyFilters(list, f, today?)` takes an optional third argument.
  - `lib/filters.ts` also exports `EMPTY_FILTERS`.
  - `lib/data.ts` also exports `isUsingMockData()`. Show a "sample data" notice when it returns true.
  - `lib/deadline.ts` also exports `BadgeKind`. `lib/tracking.ts` also exports `TRACKING_KEY`.
- **Behaviour notes for the UI:**
  - `getBadges` returns badges in display order: at most one deadline badge (`closed` or `closes-*`), then `new` or `updated`. `updated` is suppressed when `new` is shown.
  - `closed` also covers the ended and cancelled statuses.
  - Labels: "Closes today", "1 day left" / "N days left", "New", "Updated", "Registration closed".
  - `isArchived` is true for any status other than open, a past `endDate`, or a passed `registrationDeadline`.
  - `useTracking().ready` is false on the server and during hydration. Render a neutral tracking control until it is true.
  - `getAllHackathons()` uses `data/mock-hackathons.json` when `data/hackathons.json` is empty or `USE_MOCK_DATA=1`. Invalid data throws with a readable message.
- **Log:** `.claude/multiagent/logs/2026-12-01-logic-builder.md`

### orchestrator (acting as ui-builder) · 2026-12-01
- **Built design v1 with MOCK data:** `app/layout.tsx`, `app/globals.css` (tokens), `app/page.tsx`, `app/archived/page.tsx`, and in `components/`: `Tracker`, `Pass`, `StatusPicker`, `Stamp`, `FilterPanel`, `format.ts`.
- **Mock data:** `data/mock-hackathons.json`, generated by `scripts/gen-mock.mjs`. It has 17 fictional events with `example.com` links.
- **How "today" works:** the server render uses `dataDate`, the latest `lastVerified`. The client switches to `todayIST()` through `useSyncExternalStore`, which avoids both Next 16 prerender time errors and hydration mismatches.
- The data-researcher stays on hold until the user approves the design.

### data-researcher (tn) · 2026-12-01 (pasted by orchestrator; the agent was blocked from editing this file)
- 17 TN offline/hybrid events in `data/staging/tn.json`, each checked on its Unstop (AMP), Devfolio or organiser page.
- Deadlines run 2026-12-02 to 2027-02-10, plus 3 events with no deadline that start Jan–Feb 2027.
- Trivora's city comes from aggregators only. Unstop "12:00 AM" deadlines may close the evening before.
- Log: `.claude/multiagent/logs/2026-12-01-data-researcher-tn.md`

### data-researcher (online) · 2026-12-01 (pasted by orchestrator)
- 13 online events in `data/staging/online.json`. Unstop and Devfolio were read through their public JSON, and Devpost through curl because WebFetch gets a 403.
- An online event with an offline final at IIT Madras stays online, with the final noted in `eligibility`.
- Flagged HackZ'26 (CEG) for the TN region. It could not be verified and is left as a lead.
- Log: `.claude/multiagent/logs/2026-12-01-data-researcher-online.md`

### data-researcher (rest) · 2026-12-01 (pasted by orchestrator)
- 23 offline/hybrid events outside TN in `data/staging/rest.json`. Coverage: Telangana 5, Karnataka 4, Kerala 2, Andhra Pradesh 1, Goa 1, Maharashtra 3, Delhi/Haryana 2, Punjab 3, Himachal Pradesh 1, Madhya Pradesh 1.
- Conventions:
  - An event with online prelims and an offline finale is `offline`, and its dates are the finale dates.
  - Where only finalists pay, `fee.amount` is the finalist fee, explained in notes.
- Unstop tip: append `/amp` to a listing URL to read it.
- Low confidence: Novathon, GOA BUILDATHON, the Zenith deadline, the Hack for Good dates.
- Log: `.claude/multiagent/logs/2026-12-01-data-researcher-rest.md`

### orchestrator · 2026-12-01 (Build 008)
- Wrote `scripts/merge-staging.ts` (`npm run merge`) and merged the 3 staging files into 53 events. The changelog's first entry is marked as the initial seed.
- `lib/deadline.ts` change by the orchestrator: events in the earliest changelog entry never get "New". Added a test (50 total).
- `components/format.ts` `placeOf()` no longer repeats the city when the venue already contains it.
