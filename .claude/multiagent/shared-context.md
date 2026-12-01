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
| data-researcher | not started | |
| logic-builder | not started | |
| ui-builder | not started | |

## Handoffs
<!-- append below: ### <agent> · <date> -->
