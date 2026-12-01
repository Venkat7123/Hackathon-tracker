# Timeline

Newest entries at the bottom. Each entry has four parts: **Did** (what I did), **Obstacle** (what got in the way), **Decision** (what I chose), **Next** (what comes after).

---

## 2026-12-01: Planning
- **Did:** Read PROMPT.md. The project was empty. Agreed the requirements with the user: a Next.js app, a Claude cloud scheduled task for the daily run, personal status plus deadline-badge tracking, and the three-tier sort (TN offline/hybrid, then online, then other states). Scope covers the platforms, TN colleges, government and corporate events, ideathons and coding contests.
- **Obstacle:** The user asked whether running Claude in the cloud costs money.
- **Decision:** Use a Claude Code cloud scheduled task. It runs on the user's Pro/Max plan usage with no separate bill. Vercel's Hobby plan and GitHub are free. A GitHub Action with an API key was rejected because it bills per token.
- **Next:** Wait for the user's second round of requirements.

## 2026-12-01: Second round of requirements
- **Did:** Added the new requirements: the frontend-design skill, a light theme with good fonts, CLAUDE.md, a build report per build, this timeline, multiple agents with shared context and logs.
- **Obstacle 1:** The frontend-design plugin is in the marketplace folder but not enabled in this session, so it isn't available to load as a skill.
- **Decision 1:** Read its `SKILL.md` directly and follow it. The user can run `/plugin install frontend-design@claude-plugins-official` to enable it properly.
- **Obstacle 2:** The skill names a cream background, ALL-CAPS labels, middle dots and "→" buttons as AI tells, and my first mockup used them.
- **Decision 2:** Keep the warm, light, saffron direction the user picked and drop those tells.
- **Obstacle 3:** Claude Code treats `.claude/agents/*.md` as subagent definitions.
- **Decision 3:** Put the shared context and logs in `.claude/multiagent/` and put real subagent definitions in `.claude/agents/`.

## 2026-12-01: Build 001, scaffold
- **Did:**
  - Scaffolded Next.js with `create-next-app@latest`, which gave 16.4.6, React 19.3 and Tailwind 4.3. Added Zod, Vitest and tsx.
  - Ran `git init` on `main`.
  - Wrote `lib/schema.ts`, the empty data files, npm scripts, the `.claude/` docs, the shared context and the three agent definitions.
- **Obstacle 1:** `create-next-app` won't scaffold into a non-empty folder.
- **Decision 1:** Scaffolded in the scratchpad and copied the files in, leaving out its `.git` and sample SVGs.
- **Obstacle 2:** Next 16 ships breaking changes: `AGENTS.md` warns that its APIs differ, and `cacheComponents` is on by default.
- **Decision 2:** Agents must read `node_modules/next/dist/docs` before using Next APIs.
- **Obstacle 3:** The planned `output: 'export'` adds limits and isn't needed on Vercel.
- **Decision 3:** Use a native Vercel build.
- **Obstacle 4:** The project lives in OneDrive, so syncing `node_modules` can be slow.
- **Decision 4:** Leave it for now (it's gitignored). Suggest the user exclude it from OneDrive sync if it causes trouble.
- **Next:** Step 2. Run data-researcher, logic-builder and ui-builder in parallel. ui-builder stops at the design plan until the user approves.

## 2026-12-01: Build 002, UI design v1 with sample data
- **Did:**
  - Wrote the design plan (pass, stub and stamp) and built the full UI on 17 sample events.
  - logic-builder built tiers, sorting, badges, filters and tracking, with 49 tests, in parallel.
  - Checked the build and took desktop and mobile screenshots.
- **Obstacle 1:** The user wants the UI final before any real data.
- **Decision 1:** Use generated sample data in `data/mock-hackathons.json`. The app falls back to it while the real file is empty, and a notice says the events aren't real. The data-researcher is on hold.
- **Obstacle 2:** In Next 16, using `new Date()` during prerender, and any extra export from a page file, both cause errors.
- **Decision 2:** The server renders with the data's "last checked" date, and the browser switches to the real IST date after loading. Helper exports moved to `components/format.ts`.
- **Obstacle 3:** The frontend-design skill flagged my first ideas (cream background, all-caps labels, identical cards, monospace figures) as AI tells.
- **Decision 3:** Changed each one. See the self-review in `design-plan.md`.
- **Obstacle 4:** Lint rejected a setState call inside an effect.
- **Decision 4:** Read the `#mine` hash with `useSyncExternalStore` instead.
- **Next:** The user reviews the design. Iterate on it, then move to Build 003 with real data.

## 2026-12-01: Build 003, UI v2 (new card, collapsible filters)
- **Did:** Replaced the ticket-style pass with a simple grid card (name, where, dates, deadline bar, tracks, Register/Track). Moved filters into a collapsible panel under the search bar. Removed the sidebar and the phone sheet.
- **Obstacle 1:** The user said the ticket card "is not good", and wanted to see only 5 fields.
- **Decision 1:** Keep the colours, fonts and stamp, which they liked. Show exactly the 5 fields they asked for, plus the Register and Track actions, because tracking is a core feature.
- **Obstacle 2:** Plain headless Chrome screenshots can't show tracked state or an open panel.
- **Decision 2:** Wrote a small CDP driver in the scratchpad that seeds localStorage and clicks Filters before taking the screenshot.
- **Next:** The user reviews v2. Once the UI is approved, Build 004 brings in real data from the data-researcher.

## 2026-12-01: Build 004, UI v3 (fee, Not going to archive, no My list, no notice)
- **Did:** Removed the sample-data notice. Added a fee row to the card. Not going now moves an event to a "Not going" section on the Archive page. Removed the My list tab.
- **Obstacle 1:** If a Not going event goes to the archive, there needs to be a way to undo it.
- **Decision 1:** The archive has a separate "Not going" section where Register and Track still work. Changing Track sends the event back to Open.
- **Obstacle 2:** The bash heredoc broke on quoting when I ran an inline Python edit.
- **Decision 2:** Edit scripts now go in scratchpad files and run with `python -I`.
- **Next:** Further UI feedback from the user, or approval. After that, Build 005 brings in real data.

## 2026-12-01: Build 005, UI v4 (compact header, wider layout, card reorder)
- **Did:** Shrank the header to one row, widened the page and cut the side gutters, put the fee beside the date, moved the deadline banner below the tracks and pinned it to the bottom of the card, and scaled the section headings down to match.
- **Obstacle 1:** "Register banner next to tracks" could mean either after the tracks or side by side with them.
- **Decision 1:** Put it directly after the tracks, pinned to the bottom so the banners line up across cards. Side by side would be cramped in a card about 470px wide. Flagged this to the user.
- **Obstacle 2:** A privacy hook blocked commits that put the user's email into the git command line.
- **Decision 2:** Commit with the user's existing global git identity instead of passing `-c user.email`.
- **Next:** More UI review, or approval. After that, real data (Build 006).

## 2026-12-01: Build 006, UI v5 (side gaps back, Interested button)
- **Did:** Restored moderate side gutters (max 1440px wide, 16/32/48px padding). Added an Interested toggle next to the search box that narrows the Open list to events marked Interested.
- **Obstacle:** The user had asked for smaller gaps in v4, then for some gaps back.
- **Decision:** Settle between the two: v1 had 1180px and 32px, v4 had 1560px and 24px, v5 has 1440px and 48px.
- **Next:** More UI review, or approval. After that, real data.

## 2026-12-01: Build 007, double ₹ fix
- **Did:** Replaced the ₹ glyph icon on the fee row with a ticket-outline SVG.
- **Obstacle:** Both the icon and `formatFee()` output a ₹, so paid fees showed "₹ ₹150".
- **Decision:** Use an icon that isn't a currency sign, and keep ₹ only in the amount text.
- **Next:** More UI review, or approval. After that, real data.

## 2026-12-01: Build 008, real data seed (53 events)
- **Did:**
  - The user approved the UI.
  - Ran 3 data-researcher agents in parallel (TN, online, other states), each writing its own staging file.
  - Wrote `scripts/merge-staging.ts` and merged the 3 files into 53 events: 17 TN, 13 online and 23 other states.
  - Validated the data, spot-checked one event against its live page, fixed the "New" tag flood and the repeated city names.
- **Obstacle 1:** All 3 researchers writing to `data/hackathons.json` at once would collide.
- **Decision 1:** Each writes `data/staging/<region>.json`, and a deterministic merge script combines them. The daily run reuses this.
- **Obstacle 2:** Unstop pages render with JavaScript only, Devpost returns 403, and Hack2skill lists events through JavaScript.
- **Decision 2:** Read Unstop through its `/amp` pages, Devfolio and Unstop through their public JSON, and Devpost through curl. Skip events that can't be verified.
- **Obstacle 3:** The permission system blocked the agents from writing handoff notes to shared-context.md (they were limited to named files).
- **Decision 3:** The orchestrator pasted their notes in.
- **Obstacle 4:** Every seeded event had firstSeen set to today, so all 53 would show "New".
- **Decision 4:** Events in the earliest changelog entry (the seed) are never "New". Added a test.
- **Obstacle 5:** One event could not be confirmed: HackZ'26 at CEG, flagged by the online researcher.
- **Decision 5:** Left it out under the no-guessing rule and kept it as a lead for the daily run.
- **Next:** `UPDATE_PROMPT.md`, a dry run, GitHub and Vercel, then `/schedule`.

## 2026-12-01: Build 009, git pushable
- **Did:** Un-ignored `.claude/` docs, ignored local settings and staging output, added `.gitattributes` (LF) and `README.md`, scanned for secrets, and checked that a fresh clone installs, tests and builds.
- **Obstacle 1:** `.gitignore` had picked up a `.claude/` line in Build 002, so most of the docs were never committed.
- **Decision 1:** Track `.claude/` and ignore only `settings.local.json` and `worktrees/`. The cloud run needs `CLAUDE.md`, the agents and the shared context.
- **Obstacle 2:** The `gh` CLI isn't installed, so I can't create the GitHub repo from here.
- **Decision 2:** The user creates an empty repo on github.com, or installs gh. I add the remote and push once I have the URL.
- **Next:** The user gives a repo URL. Push, connect Vercel, then `UPDATE_PROMPT.md` and `/schedule`.
