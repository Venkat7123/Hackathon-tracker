# Build 007: Fix the double ₹ on the fee (2026-12-01)

## Problem
Paid events showed the rupee sign twice, for example "₹ ₹150 per person". A ₹ glyph was being used as the row icon, and the amount text already starts with ₹.

## Fix
- The fee row's icon is now a small **ticket outline**, matching the other line icons (pin and calendar). The amount keeps its own ₹.
- Free events still show "Free entry" in green next to the same ticket icon.

## Files
- `components/EventCard.tsx` (new `TICKET` icon path)

## Verified
- Typecheck, eslint and build are clean.
- A CDP screenshot shows "₹300 per team", "₹200 per team" and "Free entry" with a single ₹.
