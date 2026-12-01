# Build 006: UI v5, side gaps back and an Interested button (2026-12-01)

## Why
The user's feedback on v4: add some space back on the left and right, and add a button next to the search box that shows the events marked Interested.

## What changed
- **Side gaps:**
  - Page width capped at 1440px, down from 1560px.
  - Side padding is 16px on phones, 32px on tablets and 48px on desktop.
  - This sits between the original v1 spacing and the tight v4 spacing.
- **Interested button,** between the search box and Filters:
  - Shows a heart icon, the word "Interested" and a count of open events marked Interested. On phones it shows just the heart and the count, to save room.
  - Clicking it shows only Interested events, still grouped into the 3 tier sections. The button turns saffron with a filled heart. Clicking again shows everything.
  - It combines with search and filters.
  - If nothing is marked Interested yet, an empty state explains how to mark events and offers a "Show all events" button.
  - It only appears on the Open page, not the Archive.

## Files
- `components/Tracker.tsx`

## Verified
- `npm test` (49 of 49), typecheck, eslint and build are clean.
- CDP screenshots of desktop with the Interested button on (2 interested events shown) and of a 390px phone view.
