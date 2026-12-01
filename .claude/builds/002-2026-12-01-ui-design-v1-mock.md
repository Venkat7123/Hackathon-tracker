# Build 002: UI design v1 with sample data (2026-12-01)

## What changed
- **Design:** each event is drawn as a **pass**, like a college fest pass:
  - The body holds the facts: where, when, fee, team, prizes and who can join.
  - A perforated tear line separates the body from a **stub**.
  - The stub shows the big *days left to register* number, the Register button and Track.
  - The stub turns red at 3 days or fewer and saffron at 7 days or fewer.
  - Choosing a Track status presses an **ink stamp** onto the pass: Interested, Registered, Submitted or Not going.
  - The full plan is in `.claude/multiagent/design-plan.md`.
- **Colours and fonts:** Chalk `#F3F4EF` page, Ink `#1D2340` text, Saffron `#FF7A00` accent, plus Leaf, Signal and Stamp blue. Bricolage Grotesque for display, Inter for body.
- **Pages:**
  - `/` shows three numbered sections: 1 In Tamil Nadu, 2 Online, 3 Elsewhere in India.
  - `/#mine` shows My list.
  - `/archived` shows past events.
- **Filters:** mode, closing within (today, 3, 7 or 30 days), fee, type and state, plus search. They sit in a sticky sidebar on desktop and a bottom sheet on mobile.
- **Sample data:** `data/mock-hackathons.json` has 17 fictional events, all linking to example.com. A notice at the top of the page says they're not real. The app switches to real data automatically once `data/hackathons.json` has entries.
- **Logic (logic-builder agent):** tiers, sorting, deadline badges, filters, tracking (saved in the browser), data loading and `npm run validate`, with 49 passing tests.

## Files
- `app/`: `layout.tsx`, `globals.css`, `page.tsx`, `archived/page.tsx`
- `components/`: `Tracker.tsx`, `Pass.tsx`, `StatusPicker.tsx`, `Stamp.tsx`, `FilterPanel.tsx`, `format.ts`
- `lib/`: `sort.ts`, `deadline.ts`, `filters.ts`, `data.ts`, `tracking.ts`
- `scripts/`: `validate.ts`, `gen-mock.mjs`
- `tests/*`, `vitest.config.ts`
- `data/mock-hackathons.json`

## How to use
```
npm run dev            # open http://localhost:3000
```
Things to try:
1. Pick a status in **Track** on any pass. The stamp should drop onto the pass. Reload the page and it should still be there.
2. Open **My list** to see only the events you track.
3. Use the filter chips, such as Free only or 3 days, and the search box.
4. Make the browser narrow, or use phone view in DevTools, to see the mobile layout and the Filters sheet.
5. Open **Archive** to see the 2 past events.

## How it was verified
- `npm test`: 49 of 49 pass. `npm run typecheck`, eslint and `npm run build` are clean. Both pages are static.
- Headless Chrome screenshots at desktop (1366px) and mobile (500px) widths.
- **Not yet checked by eye:** the stamp animation and the mobile filter sheet.

## Next
The user reviews the design and asks for changes. Once it's approved, the data-researcher replaces the sample data with real events (Build 003).
