# data-researcher (rest of India: offline/hybrid outside Tamil Nadu), 2026-12-01

Output: `data/staging/rest.json` with 23 events. It passes `HackathonList` validation (tsx one-liner). There are no duplicate ids or registration URLs, and no overlap with `staging/online.json` or `staging/tn.json` by id, URL or name plus organizer.

## Method
- I ran about 14 web searches. Aggregators gave the leads: brabble.ai city pages (hyderabad, bengaluru, kochi, pune, delhi, visakhapatnam, thiruvananthapuram), contesthunt.in (Devfolio mirror) and techsnap.in (January 2027 list). I then opened each event's own page.
- **Unstop:** normal pages return only the site title or a "cookies disabled" error. The `/amp` variant of each listing renders the full details, so I verified every Unstop event through `<listing-url>/amp`. The stored `registrationUrl` is the canonical, non-amp URL.
- **Devfolio:** subdomain pages render most fields. They often omit the deadline ("Applications close in" with no date) and the mode. In those cases I took the deadline from techsnap or brabble and the in-person flag from contesthunt or brabble, all of which read Devfolio's own data. Affected events: Innerve 11.0, Makeathon 9.0, HACK 6.0, haxfinity, Hack For Tomorrow (also confirmed on hft.excelmec.org) and GOA BUILDATHON.
- I tried a curl probe of Unstop's JSON API. The permission classifier denied it, and I did not retry.

## Conventions used
- When an event has online prelims and an offline finale, mode is `offline` and startDate/endDate are the **offline finale dates**. Applies to Inceptrix, Incursion, Zenith, GITAM, Quasar, CodeBuild, HackSmart and Makeathon.
- Mode is `hybrid` only where the in-person part is optional or explicitly mixed: Hack for Good (finalists can present by video call) and Merry Shipmas (online kickoff and shipping week, plus an in-person build day).
- Where only finalists pay, the fee amount is the finalist fee, with an explanation in notes. Inceptrix is ₹1,000 per team and Incursion is ₹899 per team.
- PromptWars Hyderabad has a ₹250 per person "participant-services contribution". The organizer says it is not an entry fee, but I recorded amount 250 with a note.

## Per-event caveats
- **Merry Shipmas:** the page gives the deadline as "12 Dec 2026, 12:00 AM IST", which is the start of 12 Dec, so I stored 2026-12-11.
- **Zenith'2k26:** the listed deadline is 13 Dec, but the Round 1 submission deadline is 4 Dec. This is inconsistent on the page, so I stored 13 Dec and added a note.
- **Hack for Good:** finals are listed as 9 Dec but the shortlist as 10 Dec, which conflicts. startDate and endDate are null.
- **UDAYA 2.O:** brabble shows it "shuts in 1 day", but no exact date was found, so the deadline is null. The event is on 4 Dec.
- **HackTU 8.0:** applications are not open yet. Included because the start date (2027-02-06) is in the future.
- **Novathon 2027:** the registration desk is "coming soon". registrationUrl is the event homepage. The organizer is a small private company (Kernn Automations).
- **GOA BUILDATHON '27:** the organizer is not named and the venue is not announced. The deadline comes from techsnap only.
- **GITAM AI Challenge:** the page mixes 2026 and 2027 in its title. I typed it as an ideathon (idea, prototype and pitch).
- **HackSmart 2.0:** techsnap gives 1 Jan 2027 as the event date, but Unstop gives 6–7 Feb 2027. I used Unstop.
- **TecHacks 5.0:** the Devfolio page says registration closes 10 Jan 2027, while techsnap says 31 Dec 2026. I used the Devfolio page.

## Skipped (and why)
- MakerSpark (IIITM-K Thiruvananthapuram, 9 Dec): brabble shows its registration closed on 26 Nov.
- NariYukti / ACM-W Hackathon 2027 (Hubballi): Round 1 deadline was 15 Nov 2026, now closed.
- CMR Hackfest 4.0 (Hyderabad): registration closed. Hacktopia Pune: closed 13 Nov.
- Smart India Hackathon 2026: idea submission closed 9 Oct, and the finale dates are unofficial.
- T-Hub Idea 33, She Builds Tech 3.0, KeralAI, LEAP Mangaluru: closed.
- Grok Bot x Cursor Hackathon Kochi (Luma): the date was not visible on the organizer page, registration needs host approval, and prizes are vague. Low confidence.
- Hackday Dec (TrishulX): online event, so out of region.
- Clash of Commits (VIT Chennai): Tamil Nadu, covered by the TN researcher.
- Hack Nexus 2027 (Nagpur): organizer not named on the aggregator, and I didn't open the Devfolio page within budget.
- Inceptrix listing on dev.events: no details; I used the Unstop listing instead.
- Many Bengaluru/Pune/Delhi Unstop items on brabble were quizzes, auctions, gaming or business events, so they are out of scope.
- Not verified within budget, but candidates for a later run: AI Vibeathon 1.0 and TCU Hack Day (Delhi), 404 Not Found Hackathon (Delhi), Central India Hackathon 4.0 (Nagpur), REFRACT 1.0 (Kolkata), Diversion 2k27, doubleSlash 5.0, Texus 2027, DevNexus Vidisha, RVITM Code Battle (Bengaluru).
