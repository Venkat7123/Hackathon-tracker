# Hackathon Tracker: codebase map

> This file is loaded automatically every session. Keep it current: update it after **every** build step.
> Also read `AGENTS.md`. Next.js 16 has breaking changes, and its docs are in `node_modules/next/dist/docs/`.

## What this is
A Next.js app listing hackathons, ideathons and coding contests across India. The owner is a student in Tamil Nadu who tracks events personally. A Claude **cloud scheduled task** updates `data/hackathons.json` daily and pushes to GitHub, and Vercel redeploys.

**Priority order:**
1. Tamil Nadu, offline or hybrid
2. Online, India-wide
3. Offline or hybrid in other states

Within a tier, the soonest registration deadline comes first. Past or closed events go to Archived.

## Working rules (from PROMPT.md)
1. UI follows the **frontend-design** skill. It's light, vibrant and industry-grade, with no AI tells (see `.claude/multiagent/shared-context.md`).
2. After every build:
   - update this file
   - write `.claude/builds/NNN-YYYY-MM-DD-<title>.md` (what changed, how to use it, how to verify)
   - append to `.claude/TIMELINE.md` (what I did, any obstacle, the decision, what's next)
   - add decisions to `.claude/DECISIONS.md`
   - update persistent memory
3. Multi-agent work uses `.claude/multiagent/shared-context.md` as the contract. Each agent logs to `.claude/multiagent/logs/`. Agent definitions are in `.claude/agents/`.
4. We go **one step at a time** and review with the user after each step.

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | dev server at http://localhost:3000 |
| `npm run build` | production build |
| `npm test` | Vitest unit tests |
| `npm run merge` | merge `data/staging/*.json` into the data (`-- --dry-run` previews, `-- --clean` deletes staging) |
| `npm run validate` | validates `data/*.json` against `lib/schema.ts` |
| `npm run typecheck` | `next typegen && tsc --noEmit` (route types like LayoutProps are generated) |

## Stack
Next.js 16.4.6 (App Router, Turbopack, `cacheComponents: true`), React 19.3, Tailwind v4 (`@tailwindcss/turbopack`), TypeScript, Zod 3.25, Vitest 3.2, tsx. Deployed natively to Vercel (no static export).

## File map
| Path | Purpose | Status |
|---|---|---|
| `lib/schema.ts` | Zod schema and types for `Hackathon` and `ChangelogEntry`, the single source of truth | done |
| `data/hackathons.json` | real event data, edited by the daily run | 53 events (seeded 2026-12-01) |
| `data/mock-hackathons.json` | 17 fictional events for design work, from `scripts/gen-mock.mjs` | done |
| `data/changelog.json` | per-run record of what was added, updated and closed; the earliest entry is the initial seed, whose events never show New | 1 entry |
| `data/staging/` | per-researcher output, merged by `npm run merge` and then cleared | empty |
| `scripts/merge-staging.ts` | `npm run merge [-- --dry-run, --clean]`: dedupe and merge staging into the data, close passed events, append the changelog | done |
| `lib/sort.ts`, `lib/deadline.ts`, `lib/filters.ts`, `lib/data.ts`, `lib/tracking.ts` | tiers and archive rules, badges and IST today, filters, mock-fallback data loader, localStorage tracking hook | done, tested |
| `tests/*` | Vitest, 49 tests | done |
| `scripts/validate.ts` | data validation CLI | done |
| `app/page.tsx`, `app/archived/page.tsx` | server pages that load data and render `Tracker` | done (v1) |
| `components/Tracker.tsx` | client shell: compact header, Open/Archive nav, search plus Interested toggle plus Filters toggle, tier sections in a card grid; archive splits into Not going and Past and closed | done (v5) |
| `components/EventCard.tsx` | event card: name, where, date plus fee on one line, tracks, deadline bar (pinned to the bottom), Register/Track, stamp | done (v4) |
| `components/Stamp.tsx`, `StatusPicker.tsx`, `FilterPanel.tsx`, `format.ts` | ink stamp, Track select, collapsible filter panel, date and fee formatting | done (v2) |
| `app/globals.css` | design tokens (`@theme`), focus ring, stamp animation | done (v2) |
| `UPDATE_PROMPT.md` | instructions for the daily cloud run | planned |
| `.claude/agents/*.md` | subagents: data-researcher, logic-builder, ui-builder | done |
| `.claude/multiagent/` | shared context, design plan, agent logs | started |

## Current state
- **Builds 001–009 are done.** The UI (v5) is approved, real data is live (53 events), and the repo can be pushed (README, LF line endings, `.claude/` docs tracked). Next: push to the user's GitHub repo, connect Vercel, write `UPDATE_PROMPT.md`, then `/schedule`.
- **Git:** `.claude/` docs are tracked, except `settings.local.json` and `worktrees/`. `data/staging/*.json` is ignored. Commit with the user's global git identity. Never pass the email on the command line (a privacy hook blocks it).
