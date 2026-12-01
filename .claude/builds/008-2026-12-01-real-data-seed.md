# Build 008: Real data, the first seed of 53 events (2026-12-01)

## What changed
- **53 real, verified events** are in `data/hackathons.json`, so the app no longer uses the sample data:
  - **Tier 1, Tamil Nadu offline or hybrid:** 17 events. Chennai has IIT Madras/Shaastra, VIT Chennai, SRM, Sathyabama, SIMATS, Panimalar and Shiv Nadar. There are also events in Coimbatore, Ooty, Tiruchengode, Rasipuram and Vellore.
  - **Tier 2, online:** 13 events. Organisers include IIT Madras, IIIT Allahabad, NIT Rourkela, BIT Mesra and IIT Ropar, plus Devpost events from Google, Adobe and Atlassian.
  - **Tier 3, other states:** 23 events in Telangana, Karnataka, Kerala, Maharashtra, Punjab, Delhi, Haryana, Goa, Andhra Pradesh, Himachal Pradesh and Madhya Pradesh.
  - 43 are free to enter. 7 have no published deadline yet; they're included because their start dates are upcoming.
- **Multi-agent research:** 3 `data-researcher` agents ran in parallel, one per region. Each wrote its own `data/staging/<region>.json`, so they couldn't collide. Their logs are in `.claude/multiagent/logs/2026-12-01-data-researcher-{tn,online,rest}.md`.
- **New `scripts/merge-staging.ts`** (`npm run merge`, with `--dry-run` and `--clean` options):
  - Merges the staging files into `data/hackathons.json`.
  - Removes duplicates by id, normalised registration URL, or name plus organiser.
  - Updates changed events, keeping their `firstSeen`.
  - Marks events closed or ended once their deadline or end date passes. It never deletes events.
  - Appends today's entry to `data/changelog.json`.
  - The daily cloud run will use this script.
- **"New" tag fix:** events from the first import (the earliest changelog entry) don't get a "New" tag. Otherwise all 53 would have shown it. One new test covers this, making 50.
- **Location fix:** the card no longer repeats the city when the venue text already contains it.

## Verification
- `npm run validate`: 53 entries, all valid.
- `npm test`: 50 of 50 pass. Typecheck, eslint and build are clean.
- I spot-checked Kairos 2027 against its live Unstop page. The deadline (28 Dec), dates (22–24 Jan), venue (Sathyabama Indoor Auditorium) and fee (free) all match.
- I reviewed a screenshot of the Open page with real data.

## Known data caveats (from the researchers)
- **Midnight deadlines:** Unstop deadlines marked "12:00 AM IST" may close the evening before the stored date.
- **Lower-confidence entries:**
  - GOA BUILDATHON doesn't name its organiser or venue.
  - Novathon's registration isn't open yet.
  - Trivora's city comes from aggregator sites only.
- **Deadlines from listing sites:** some Devfolio deadlines and in-person flags came from techsnap or brabble listings, because Devfolio pages don't show them.
- **Not added:** HackZ'26 (CEG), flagged by the online researcher, couldn't be verified, so it was left out as a lead for the daily run.
- **Not covered yet:** Madurai, Trichy, Salem, PSG, Kumaraguru and StartupTN had nothing verifiable today.

## How to use
- Run `npm run dev` and open http://localhost:3000. Real events show in the three tiers.
- To add more data later, put files in `data/staging/`, then run `npm run merge -- --dry-run` to preview and `npm run merge -- --clean` to apply.

## Next
- Build 009: write `UPDATE_PROMPT.md` (the daily run's instructions) and do a local dry run.
- Then create the GitHub repo and connect Vercel, which needs you to log in.
- Then set up the `/schedule` cloud task.
