# Build 004: UI v3, fees, Not going goes to the archive, My list removed (2026-12-01)

## Why
The user reviewed v2 and asked for four changes:
1. Remove the sample-data notice at the top.
2. Show the fee.
3. Move events marked "Not going" to the archive.
4. Remove "My list".

## What changed
- **Notice removed.** The `isMock` prop is gone from `Tracker` and both pages. The app still uses `data/mock-hackathons.json` while `data/hackathons.json` is empty.
- **Fee on every card,** shown as a ₹ row under the dates:
  - **Free entry** in green
  - **₹300 per team** or **₹150 per person**
  - **Fee not announced** in grey
- **Not going goes to the archive.**
  - On the Open page, events marked Not going are hidden.
  - The **Archive** page now has two sections:
    - **Not going:** still open but skipped. The Register button still works, and changing Track brings the event back to Open.
    - **Past and closed:** registration is over.
  - The Archive count includes both.
- **My list removed.** The nav is now just **Open** and **Archive**, as plain links. The `#mine` hash handling is gone. Tracking statuses still show as stamps on the cards.
- Empty states rewritten for the archive and for no open events.

## Files
- `components/Tracker.tsx`
- `components/EventCard.tsx`
- `app/page.tsx`
- `app/archived/page.tsx`

## How to use
1. Choose **Not going** in Track on any card. It disappears from Open and shows up under Archive, in the Not going section.
2. Change its Track to anything else, or to "Stop tracking", and it goes back to Open.

## Verified
- `npm test` (49 of 49), typecheck, eslint and build are clean.
- CDP screenshots of the Open and Archive pages, with one event Registered and one Not going.
