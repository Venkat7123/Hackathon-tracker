# Design plan: Hackathon Tracker (v1, for user review)

Written by the orchestrator, acting as ui-builder for the design phase, following the frontend-design SKILL.md.

## Brief, restated
- **Subject:** hackathons, ideathons and coding contests across India.
- **Audience:** a Tamil Nadu engineering student and their friends.
- **Primary job:** in under 10 seconds, see what I can still register for, near me first, and what closes soonest. Then register and keep track.
- **The user asked for:** light, vibrant, industry-level, smooth, good fonts, no "AI accents". They chose a warm editorial direction with a saffron accent.

## The idea: every event is a pass
Indian college fests run on **event passes, admit cards and rubber stamps**. Each hackathon is drawn as a pass:
- the main body holds the facts
- a **perforated tear line** separates the body from a **stub**
- the stub holds the one number that matters, *days left to register*, plus the Register button

Tracking status shows as an **ink stamp** on the pass, like "Registered" or "Submitted". The stamp is the one memorable element. Everything around it stays quiet.

## Palette
| Token | Hex | Role |
|---|---|---|
| Chalk | `#F3F4EF` | page ground: a cool, slightly green off-white, deliberately *not* cream |
| Paper | `#FFFFFF` | pass body |
| Ink | `#1D2340` | text: fountain-pen blue-black, not tinted #111 |
| Saffron | `#FF7A00` | the one bold accent: Register button, Tamil Nadu tier marker, "7 days left" stub |
| Leaf | `#0F8A4C` | free entry, Submitted stamp |
| Signal | `#E0322B` | 3 days or fewer left, closes today |
| Stamp blue | `#2747C7` | Registered stamp, focus ring, links |
| Slate | `#5B6075` / rule `#DADCD3` | secondary text, hairlines |

Contrast: Ink on Chalk is about 13:1. Saffron is a fill colour only; button text on it is Ink, never white, so it passes AA. Slate on white is about 6:1.

## Type
- **Bricolage Grotesque**, the display face. It's used for event names, section titles and the **countdown numeral on the stub**, set large and condensed with the variable `wdth` and `opsz` axes. The countdown numeral is the type-as-graphic moment.
- **Inter** for body, labels and controls, with `font-variant-numeric: tabular-nums` for dates and fees. There's no monospace anywhere.
- Scale (1.25 ratio): 12 / 14 / 16 / 20 / 25 / 31 / 39 / 61 (stub numeral).
- Sentence case everywhere, with no all-caps labels.

## Layout
### Desktop (≥ 1024px)
```
┌────────────────────────────────────────────────────────────────────────┐
│ Hackathon Tracker                         Open 15   My list 2   Archive│
│ Hackathons across India, Tamil Nadu first.   Updated today, 6:00 am    │
│ [ Search by name, college, city or theme…                          ]  │
├───────────────┬────────────────────────────────────────────────────────┤
│ Filters       │ 1  In Tamil Nadu                            6 events   │
│               │ ┌──────────────────────────────────────┬╌┬────────────┐│
│ Mode          │ │ Guindy Codeathon 2026      [Hackathon]│ │   Today   ││
│ ☐ In person   │ │ CEG, Anna University                  │ │ last day  ││
│ ☐ Hybrid      │ │ Where  Chennai, CEG Campus            ┊ │ to apply  ││
│ ☐ Online      │ │ When   12–13 Dec                      ┊ │[ Register]││
│ Type          │ │ Fee    Free        Team  2–4          ┊ │ Track ▾   ││
│ Fee           │ │ Prize  ₹1,50,000 pool                 ┊ │           ││
│ Closes within │ │ Smart cities  Healthcare     ╭REGISTERED╮           ││
│ State         │ └──────────────────────────────────────┴╌┴────────────┘│
│               │ 2  Online, from anywhere                   5 events   │
│ (sticky)      │ 3  Elsewhere in India                      4 events   │
└───────────────┴────────────────────────────────────────────────────────┘
```
- Passes are a **single-column list of wide passes**, not a grid of identical cards. The stub's tint carries urgency: red tint at 3 days or fewer, saffron tint at 7 or fewer, plain otherwise.
- Tiers are numbered 1, 2 and 3 because they really are a priority sequence. Each tier marker has its own colour: saffron, stamp blue, slate.
- Everything is left-aligned. The content column is at most 860px wide, so lines stay under 80 characters.

### Mobile (< 640px)
```
┌──────────────────────────┐
│ Hackathon Tracker   ☰    │
│ [ Search…            ]   │
│ [Filters (2)]  Open|Mine │
│ 1  In Tamil Nadu    6    │
│ ┌──────────────────────┐ │
│ │ Guindy Codeathon     │ │
│ │ CEG, Anna University │ │
│ │ Chennai   12–13 Dec  │ │
│ │ Free      Team 2–4   │ │
│ ├╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┤ │  ← tear line turns horizontal
│ │ Today  [Register] ▾  │ │
│ └──────────────────────┘ │
└──────────────────────────┘
```
On mobile, filters open in a bottom sheet.

## Interaction and motion
- **One orchestrated moment: the stamp.** Choosing a status in "Track" drops an ink stamp onto the pass: it scales from 1.3 to 1, settles with a slight rotation, and its opacity rises. It lasts 220ms. Under `prefers-reduced-motion` it appears with no animation.
- There are no entrance animations and no hover lifts on passes. Buttons and inputs get colour changes and a visible 2px stamp-blue focus ring.
- Register opens the event's own site in a new tab. The button just says "Register", with no arrow.

## Copy
- Tier titles: "In Tamil Nadu", "Online, from anywhere", "Elsewhere in India".
- Countdown wording: "Today / last day to apply", "3 days left", "No deadline listed", "Registration closed".
- Statuses: Interested, Registered, Submitted, Not going.
- Empty state: "Nothing matches these filters. Clear filters to see all 15 open events."

## Self-review against the brief and the skill's defaults
I checked each choice against the defaults the skill warns about:
- **Background:** I first reached for a cream `#FAF8F4`, which is the skill's first default. I changed it to Chalk `#F3F4EF`, a cooler, chalkboard-adjacent tone. It's still warm enough to read as editorial, without the cream and terracotta cliché.
- **Section labels:** my mockup had "TAMIL NADU · OFFLINE & HYBRID", which is two tells at once (all caps and a middle dot). I replaced it with a numbered sentence-case title.
- **Cards:** I first planned a grid of identical cards with a shared shadow. I replaced them with passes, which carry their own structure (the tear line and stub) and use urgency tints instead of decorative shadows.
- **Dates and fees:** I'd planned a monospace face. They now use Inter tabular figures.
- **Boldness:** it's spent in one place, the stamp and stub numeral. Everything else is quiet.

---
## v2 revision (2026-12-01, after user review)
- **Pass replaced by a simple card:** name, where (pin), event dates (calendar), a deadline bar (red at 3 days or fewer, saffron at 7 or fewer, grey otherwise), tracks as chips, then Register and Track. The stamp stays, smaller, top-right. Cards sit in a 1, 2 or 3 column grid.
- **Filters:** a collapsible panel under the search bar, toggled by the Filters button, which shows the active count. No sidebar or sheet.
- Palette, type, tier sections and copy tone are unchanged.
