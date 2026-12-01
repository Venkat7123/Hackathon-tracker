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
| D12 | 2026-12-01 | Finalize the UI on sample data before collecting real data | User's choice: design first | Collecting real data in parallel |
| D13 | 2026-12-01 | Design concept: each event is a pass with a tear-line stub showing the days-left countdown, and an ink stamp for tracking status | Draws on Indian college fest passes and office stamps; the stamp is the one bold element | A grid of cards, a table |
| D14 | 2026-12-01 | Palette: Chalk #F3F4EF, Ink #1D2340, Saffron #FF7A00 (button text is Ink for AA contrast), Leaf, Signal, Stamp blue. Fonts: Bricolage Grotesque and Inter, with no monospace | User's warm editorial choice, minus the cream and terracotta cliché | Cream #FAF8F4, JetBrains Mono |
| D15 | 2026-12-01 | "Today" is the data date on the server and the real IST date in the browser, via `useSyncExternalStore` | Avoids Next 16 prerender time errors and hydration mismatches; static pages stay correct between daily builds | A dynamic server render on every request |
| D16 | 2026-12-01 | Archived means the registration deadline has passed, even if the event hasn't happened yet | The main list is "what can I still register for" | Archiving only after the event ends |
| D17 | 2026-12-01 | Card v2: a plain grid card showing only the name, where, event dates, registration deadline bar and tracks, with Register/Track actions and the stamp | User disliked the ticket style and asked for those fields only | Keeping the pass, or a table/list rows |
| D18 | 2026-12-01 | Filters go in a collapsible panel under the search bar, closed by default, the same on phone and desktop | User request | Sticky sidebar and phone bottom sheet (v1) |
| D19 | 2026-12-01 | "Tracks" on the card comes from the existing `themes` field, with no schema change | Same meaning, and it avoids a migration | Adding a new `tracks` field |
| D20 | 2026-12-01 | Remove the sample-data notice | User request. The mock fallback stays in code until real data arrives | Keeping the notice |
| D21 | 2026-12-01 | Card shows the fee: "Free entry" in green, "₹N per team/person", or "Fee not announced" | User request | Hiding the fee |
| D22 | 2026-12-01 | Marking Not going moves an event to the Archive page's "Not going" section; changing the status brings it back | User request. The archive becomes "things I'm not doing" | Hiding Not going events entirely |
| D23 | 2026-12-01 | Remove the My list tab; nav is Open and Archive. Status is visible as stamps on the cards | User request | Keeping the My list tab |
| D24 | 2026-12-01 | Compact one-row header (32px title, inline tagline, slim search) | User said the header was too big | The large 54px editorial title |
| D25 | 2026-12-01 | Container up to 1560px with 12/20/24px side padding; 4 columns at 2xl | User asked for smaller side gaps | 1180px max width |
| D26 | 2026-12-01 | Card order: name, where, date plus fee on one line, tracks, deadline banner (pinned to the bottom), actions | User request; pinning lines the banners up across a row | Deadline banner above the tracks |
| D27 | 2026-12-01 | Git commits use the user's global git identity; the email is never passed on the command line | Privacy hook | Passing `-c user.email` |
| D28 | 2026-12-01 | Container max 1440px with 16/32/48px side padding | User wanted some gaps back after v4 | v4 at 1560px with small padding |
| D29 | 2026-12-01 | An "Interested" toggle button next to search (heart icon plus count) filters the Open list to events marked Interested; it stacks with filters; Open page only | User request. A quick way to see shortlisted events without a separate My list page | Restoring the My list tab |
| D30 | 2026-12-01 | The fee row icon is a ticket outline, not a ₹ glyph | The ₹ appeared twice next to the amount | Removing ₹ from the amount text |
| D31 | 2026-12-01 | Parallel research by region (TN, online, rest) into separate staging files, combined by `scripts/merge-staging.ts` | No write collisions, deterministic dedupe, reusable for the daily run | One researcher; agents editing hackathons.json directly |
| D32 | 2026-12-01 | Merge never deletes events; it closes or ends them after their deadline or end date; it keeps `firstSeen` when updating | Keeps the archive and history honest | Deleting past events |
| D33 | 2026-12-01 | Events from the initial seed (earliest changelog entry) never get the "New" tag | Otherwise all 53 seeded events would read as New | Backdating firstSeen (dishonest) |
| D34 | 2026-12-01 | An event with online prelims and an offline finale in a state counts as offline or hybrid in that state's tier; an online-only event with an offline final elsewhere stays online | You still have to travel for the finale, so where it's held matters | Always online |
| D35 | 2026-12-01 | Events with no published deadline are kept if their start date is upcoming | Big fests often open registration late | Dropping them |
| D36 | 2026-12-01 | Commit the `.claude/` docs and agents; ignore `settings.local.json`, `worktrees/` and `data/staging/*.json` | The cloud daily run and teammates need the docs and agents; per-machine files and temporary output don't belong in git | Ignoring all of `.claude/` |
| D37 | 2026-12-01 | `.gitattributes` uses `eol=lf` | The same bytes on Windows, the cloud run and Vercel; no CRLF noise | Leaving `core.autocrlf` to decide |
