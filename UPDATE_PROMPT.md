# Daily update: instructions for the scheduled Claude run

You are the daily updater for **Hackathon Tracker**, a Next.js app listing hackathons, ideathons, coding contests and design sprints across India. Your job on each run:
1. Find new events.
2. Re-check events that are closing soon.
3. Merge everything into `data/hackathons.json`.
4. Verify the result, then commit and push to `main`.

Vercel redeploys automatically on push.

Work only inside this repository. Don't change app code (`app/`, `components/`, `lib/`, `scripts/`) unless a check fails because of a clear bug, and never change `lib/schema.ts`.

---

## 0. Setup
```bash
npm ci
npm run validate        # must say "All data files are valid." before you start
```
- **Today** is the Asia/Kolkata (IST) calendar date. Get it with `TZ=Asia/Kolkata date +%F`. Call it `TODAY` below.
- Read `lib/schema.ts` for the record shape.
- Read `data/hackathons.json` so you know what's already listed. You only need each event's id, name, organizer, registrationUrl, registrationDeadline and status.

## 1. Who the user is and what matters
The user is a student in Tamil Nadu. The app sorts events into three tiers:
1. **Tamil Nadu, offline or hybrid** (`state: "Tamil Nadu"`). This is the most important tier, so search it most thoroughly.
2. **Online**, India-wide or open to Indian students (`mode: "online"`; `state`, `city` and `venue` are `null`).
3. **Offline or hybrid in other states.** South India first, then the rest.

## 2. Research
Search budget: about 30 web searches in total, plus page fetches. Split it roughly as TN 12, online 9, other states 9.

If you can launch subagents, run the three regions in parallel. Each region writes its own file:
- `data/staging/tn.json`
- `data/staging/online.json`
- `data/staging/rest.json`

Each file is a JSON array of complete `Hackathon` records. Never write to `data/hackathons.json` directly.

### What to look for
- **New events** not already in `data/hackathons.json`. Check by id, by registration URL, and by name plus organizer.
- **Re-checks:** existing events with `status: "open"` whose `registrationDeadline` is within the next 7 days, or is `null`. Look for extended deadlines, changed dates or fees, and cancellations. If something changed, include the **full** existing record with the updated fields. Merge replaces the whole record, so never send partial records.
- **Unverified leads to try again:** HackZ'26 (CEG, Anna University, Chennai). It was reported as an online ideathon closing around 15 Dec 2026 with an offline final at CEG on 29–30 Jan 2027, but it couldn't be confirmed. Add it only if you find its official page.

### Where to look
| Region | Sources |
|---|---|
| All | Unstop, Devfolio, HackerEarth, Hack2skill, Devpost (India-eligible), MLH, Reskill |
| Tamil Nadu | College fest and symposium pages: IIT Madras/Shaastra, Anna Univ/CEG, NIT Trichy/Pragyan, PSG, SSN, VIT Chennai/Vellore, SRM, Sathyabama, SIMATS, Amrita Coimbatore, Kumaraguru, CIT, TCE, KAHE, KSRCT, Panimalar. Also StartupTN and TN government. **GDG (Google Developer Groups)**: GDG Chennai, GDG Cloud Chennai, GDG Coimbatore, GDG Madurai and GDG on Campus chapters at TN colleges. List every live GDG event in one call with `https://gdg.community.dev/api/event/?status=Live&page_size=500&page=1` (and `page=2`), then keep those whose `url` contains a TN city slug (chennai, coimbatore, madurai, trichy, salem, tirunelveli, vellore). A chapter's id comes from `https://gdg.community.dev/api/chapter_slim/<slug>/`; its events from `https://gdg.community.dev/api/event_slim/for_chapter/<id>/?status=Live&page_size=50`. Add only hackathons, ideathons, coding contests and design sprints (not meetups, DevFests or workshops), and check the organiser's registration page for the fee and dates. Coverage was thin for Madurai, Trichy, Salem, Tirunelveli, PSG, Kumaraguru and StartupTN, so give those extra attention. |
| Online | SIH, MyGov, AICTE, and corporate hackathons (only if they are open now) |
| Other states | IIT, NIT, IIIT and BITS fests; T-Hub; KSUM; state startup missions |

### Reading tips
- **Unstop** listing pages are JS-only. Append `/amp` to the listing URL and fetch that instead. Store the normal listing URL, without `/amp`.
- **Devpost** returns 403 to plain fetches. Try `curl -sL` on the event or rules page.
- **Devfolio** pages often hide the deadline and the in-person flag. You can use techsnap.in, brabble.ai or contesthunt.in to fill those in, but say so in the record's `fee.notes` or `eligibility` only if it matters.
- **Unstop deadlines** written as "12:00 AM IST on D" mean the start of day D. Store `D-1`.

## 3. Rules for every record. Accuracy beats volume.
- **Verify every event on its own page:** the Unstop, Devfolio or Devpost listing, or the organiser's site. If you can't confirm a field, set it to `null`. **Never guess or invent** names, dates, fees, venues or URLs.
- **Include an event only if** `registrationDeadline >= TODAY`, or the deadline is unknown and `startDate >= TODAY`.
- **id:** a lowercase hyphen slug of organizer, name and year, like `iitm-shaastra-hackathon-2027`. Keep the existing id when re-checking.
- **Dates:** `YYYY-MM-DD`. If only the month is known, use `null`.
- **mode:** `offline`, `hybrid` or `online`.
  - Online prelims with an in-person finale in a state count as `offline` (or `hybrid`) in that state. The dates are the finale dates.
  - A purely online event stays `online`, even if a final round is held somewhere.
- **state:** the full official name, like "Tamil Nadu" or "Karnataka". It's `null` for online events.
- **fee:**
  - `amount` is in INR. 0 only if the event is explicitly free; `null` if unknown.
  - Foreign-currency fees: set `amount` to null and put the original in `notes`.
  - If only finalists pay, record the finalist fee and explain it in `notes`.
  - `perTeam` is true, false or null.
- **themes:** the event's tracks, as short strings. Use `[]` if there are none.
- **source:** one of `unstop`, `devfolio`, `hackerearth`, `hack2skill`, `devpost`, `mlh`, `reskill`, `gdg` (events on gdg.community.dev), `college`, `govt`, `corporate`, `other`.
- **Dates and status on new records:** set `firstSeen`, `lastUpdated` and `lastVerified` to `TODAY`, and `status` to `"open"`. The merge script keeps `firstSeen` for existing events.
- **Cancellations:** if an event is cancelled, send its full record with `status: "cancelled"`.

Validate each staging file before merging. For example:
```bash
npx tsx -e 'import {HackathonList} from "./lib/schema"; import fs from "node:fs"; for (const f of ["tn","online","rest"]) { const p=`data/staging/${f}.json`; if (fs.existsSync(p)) { const r=HackathonList.safeParse(JSON.parse(fs.readFileSync(p,"utf8"))); console.log(f, r.success ? "ok" : JSON.stringify(r.error.issues.slice(0,5))); } }'
```

## 4. Merge and check
```bash
npm run merge -- --dry-run     # read the summary: +added, ~updated, x closed
npm run merge -- --clean       # writes data/hackathons.json and data/changelog.json, deletes staging
npm run validate
npm test
npm run build
```
- The merge adds new events, updates changed ones, and marks open events `closed` or `ended` once their deadline or end date passes. It **never deletes** events.
- If validation, tests or the build fail, fix the **data** and run again.
- If you can't fix it, run `git checkout -- data/` and don't push anything. Report the failure in your final message.

## 5. Commit and push
Commit only `data/hackathons.json` and `data/changelog.json`. If a daily run had to fix an obvious bug, commit the fix as a separate commit with a clear message.
```bash
git add data/hackathons.json data/changelog.json
git commit -m "data: daily update TODAY (+N new, ~M updated, xK closed)"
git push origin main
```
Even when nothing new was found, commit and push. The merge still bumps `lastVerified`, closes events whose dates have passed, and adds a changelog entry.

## 6. Final message
Reply with:
- the counts (added, updated, closed, total)
- the new events, each as name, city or Online, and deadline, with Tamil Nadu events first
- any events skipped because they couldn't be verified, with the reason
- the commit hash, or why nothing was pushed
