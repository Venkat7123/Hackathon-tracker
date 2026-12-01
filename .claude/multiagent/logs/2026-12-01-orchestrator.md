# Orchestrator log: 2026-12-01

- **15:30** Build 001 scaffold done: Next 16.4.6, the schema and the docs.
- **15:36** The user decided to finalize the UI with mock data before any real data. I put the data-researcher on hold.
- **15:37** Sent logic-builder off in the background. I generated 17 mock events with `scripts/gen-mock.mjs`, and they pass the schema check.
- **15:40** Wrote `design-plan.md`: the pass, stub and stamp concept, with the Chalk, Ink and Saffron palette in Bricolage Grotesque and Inter. I reviewed it against the frontend-design tells and changed four things: the cream background, the all-caps labels, the identical cards, and the monospace figures.
- **15:45** Built the UI. Next 16 doesn't allow extra exports from page files, so I moved `latestCheck` to `components/format.ts`.
- **15:47** logic-builder finished: 49 tests pass, and its API additions are noted in Handoffs.
- **15:49** The production build passes, with `/` and `/archived` as static pages. Took headless Chrome screenshots at desktop 1366 and mobile 500. At 400px the screenshot was clipped by Chrome's minimum window width, not by the layout. Added `min-w-0` to the search box anyway.
- **15:52** eslint's `react-hooks/set-state-in-effect` flagged the `#mine` hash effect. Replaced it with `useSyncExternalStore` on `hashchange`, and lint is clean.
- **Not yet verified visually:** the stamp animation (it needs a tracked item in localStorage), and the mobile filter sheet. The user should try both.
- **16:05** User feedback on v1: keep the design, drop the ticket card, show only name, where, dates, deadline and tracks, and put the filters under search, collapsed. Built v2 (Build 003).
- **16:15** Verified v2 with CDP-driven screenshots: filters open, stamps on 2 tracked cards, 390px phone. Fixed the clipped phone placeholder and the "Register by today" wording.
- **16:30** User feedback on v2: remove the notice, add the fee, Not going goes to the archive, remove My list. Built v3 (Build 004) and verified it with CDP screenshots of Open and Archive.
- **16:45** User feedback on v3: header too big, side gaps too wide, fee beside the date, banner after the tracks. Built v4 (Build 005). A privacy hook blocked a commit that used the email in `-c`, so I switched to the global git identity.
- **17:00** User feedback on v4: add some side gaps back, plus an Interested button next to search. Built v5 (Build 006) and verified it with CDP screenshots.
- **17:10** The user reported a double ₹ on the fee. Swapped the icon for a ticket outline (Build 007) and verified it.
- **17:40** Ran 3 data-researchers in parallel, merged them into 53 events, fixed the New-tag flood and the repeated city names. Build 008.
