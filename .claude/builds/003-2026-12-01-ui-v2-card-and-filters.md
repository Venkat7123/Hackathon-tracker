# Build 003: UI v2, new card and collapsible filters (2026-12-01)

## Why
After reviewing v1, the user liked the overall design but not the ticket-style pass. They asked for:
- a different card showing only the name, where, event dates, registration deadline and tracks
- filters placed **below the search bar**, shown **only when clicked**

## What changed
- **New card, `components/EventCard.tsx`, replacing `Pass.tsx` (deleted).** The card is plain and rounded, laid out in a grid of 1 column on phones, 2 on tablets and 3 on desktop. It shows:
  1. A small **New** or **Updated** tag, when it applies
  2. The **name**
  3. **Where**, with a pin icon (venue, or "Online")
  4. **Event dates**, with a calendar icon
  5. The **registration deadline** as a coloured bar, for example "Register by 3 Dec" with "2 days left". It's red at 3 days or fewer, saffron at 7 or fewer, grey otherwise. It reads "Registration closes today" on the last day and "Registration closed" in the archive.
  6. **Tracks**, as chips (taken from the `themes` field)
  7. The **Register** and **Track** buttons. These are kept because they're needed to register and to track. The ink stamp still appears in the corner when an event is tracked.
- Removed from the card: organiser, fee, team size, prizes, eligibility, mode/type tags, and "checked on" with the source link. The data still has all of these, and they can come back in a details view later if wanted.
- **Filters:** there's now a **Filters** button next to the search box. It opens a panel right under the search bar, with groups laid out in columns. The button shows how many filters are active. The panel has an "N events match" count, **Clear filters** and **Done**. The desktop sidebar and the phone bottom sheet are gone, so phone and desktop behave the same way.
- The search placeholder is now "Search name, college, city or track".
- Removed the pass and tear-line CSS from `globals.css`. The stamp is now smaller.

## Files
- Added `components/EventCard.tsx`
- Deleted `components/Pass.tsx`
- Edited `components/Tracker.tsx`, `components/FilterPanel.tsx`, `components/Stamp.tsx`, `components/StatusPicker.tsx` and `app/globals.css`

## How to use
Run `npm run dev` and open http://localhost:3000. Then:
1. Click **Filters**, pick some chips, and click **Done**.
2. Choose a status in **Track** on any card, and the stamp appears in its corner.

## Verified
- `npm test` (49 of 49), typecheck, eslint and build are all clean.
- Screenshots driven through Chrome DevTools: desktop with the filters open and 2 tracked events showing stamps, and a 390px phone view.
