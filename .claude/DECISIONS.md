# Decisions

Each entry records the decision, why it was made, and what else was considered. Newest last.

| # | Date | Decision | Why | Alternatives considered |
|---|---|---|---|---|
| D1 | 2026-12-01 | Next.js + React app | User's choice | Static HTML+JSON, full-stack with a database |
| D2 | 2026-12-01 | Data is a JSON file in git, with no database | The daily Claude run just edits the file, and git history becomes the audit log | Supabase, SQLite |
| D3 | 2026-12-01 | Daily update via a Claude Code cloud scheduled task | Uses the user's plan with no separate bill, and runs while the PC is off | Windows Task Scheduler (needs the PC on); a GitHub Action with an API key (billed per token) |
| D4 | 2026-12-01 | Hosting on Vercel Hobby, built natively | Free, redeploys on every push, and Next.js needs no export limits there | Static export to GitHub Pages |
| D5 | 2026-12-01 | Three tiers: TN offline/hybrid, then online, then other states. Soonest deadline first within each | User requirement | Sort by event date, or newest first |
| D6 | 2026-12-01 | An online event run by a TN organizer counts as Tier 2 (online) | The tiers are about whether you can attend in person | Using the organizer's location |
| D7 | 2026-12-01 | Tracking is stored in localStorage, with no accounts | Single user, and simplest | Supabase sync (possible later) |
| D8 | 2026-12-01 | Visual direction: warm editorial, light, saffron accent, with the frontend-design skill's AI tells removed | User's choice and their "no AI accents" rule | Clean SaaS, bold colourful |
| D9 | 2026-12-01 | Docs go in `.claude/`; agent shared context in `.claude/multiagent/`; subagent definitions in `.claude/agents/` | `.claude/agents/` is reserved for subagent definitions | Putting everything in `.claude/agents/` |
| D10 | 2026-12-01 | Unknown fields are `null`; the data never guesses | Trust: fees and dates must be correct | Filling in best guesses |
| D11 | 2026-12-01 | Zod schema in `lib/schema.ts`, shared by the app and the validate script | Stops the daily run from pushing broken data | No validation, or JSON Schema |
