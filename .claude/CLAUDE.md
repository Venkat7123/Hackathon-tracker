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
| `npm run validate` | validates `data/*.json` against `lib/schema.ts` |
| `npm run typecheck` | `next typegen && tsc --noEmit` (route types like LayoutProps are generated) |

## Stack
Next.js 16.4.6 (App Router, Turbopack, `cacheComponents: true`), React 19.3, Tailwind v4 (`@tailwindcss/turbopack`), TypeScript, Zod 3.25, Vitest 3.2, tsx. Deployed natively to Vercel (no static export).

## File map
| Path | Purpose | Status |
|---|---|---|
| `lib/schema.ts` | Zod schema and types for `Hackathon` and `ChangelogEntry`, the single source of truth | done |
| `data/hackathons.json` | event data, edited by the daily run | empty, to be seeded |
| `data/changelog.json` | per-run record of what was added, updated and closed | empty |
| `lib/sort.ts`, `lib/deadline.ts`, `lib/filters.ts`, `lib/data.ts`, `lib/tracking.ts` | logic (API in shared-context) | planned |
| `scripts/validate.ts` | data validation CLI | planned |
| `app/`, `components/` | UI | scaffold only |
| `UPDATE_PROMPT.md` | instructions for the daily cloud run | planned |
| `.claude/agents/*.md` | subagents: data-researcher, logic-builder, ui-builder | done |
| `.claude/multiagent/` | shared context, design plan, agent logs | started |

## Current state
- **Step 1 (scaffold) is done.** Steps 2–6 are pending; the plan is at `C:\Users\admin\.claude\plans\prompt-md-view-this-and-clever-clarke.md`.
