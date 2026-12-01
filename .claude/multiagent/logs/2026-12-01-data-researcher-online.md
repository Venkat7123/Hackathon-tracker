# data-researcher (online region) · 2026-12-01

Scope: online events open to participants in India. Output: `data/staging/online.json` (13 events, schema-valid).

## Timeline
- Read `shared-context.md` and `lib/schema.ts`.
- Ran web searches for general online India hackathons, Unstop, Devfolio, Hack2skill, MyGov, SIH, IndiaAI/AICTE/MeitY and corporate hackathons. About 8 searches were used. Most search results were aggregator pages (Internshala, startupgrantsindia) showing closed or stale 2025 events.
- **Unstop**: the public search API (`/api/public/opportunity/search-result?opportunity=hackathons&oppstatus=open`) returned 171 open listings across 4 pages. I filtered to `region === "online"` and read the full detail text, prizes, team size and registration window for each selected event.
- **Devfolio**: the public search API (`api.devfolio.co/api/search/hackathons`, `type: application_open`) returned 22 listings. 3 are online India events (promptwaves, HackOdisha 6.0, Winter of Code 6.0). I read their descriptions, FAQs and `reg_ends_at`.
- **Devpost**: the API (`/api/hackathons?status[]=open&challenge_type[]=online`) returned 51 listings. I read the rules pages through curl because WebFetch got HTTP 403. India eligibility was confirmed for Codegeist 2026 (Atlassian) and Deck the Pixels (Google).
- **HackerEarth**: the events feed has 4 live items (AU Bank AUreka, Hurix, Cepheid, ContextCon). Their pages give no deadline, eligibility or fee.
- **MLH**: the 2027 season page lists only In Person or Hybrid events, with no Digital events upcoming.
- **Reskill** (`/allhacks`): all visible listings show "Registration Closed".
- **Hack2skill**: the homepage and listing page are JS-rendered with no data. A search turned up no confirmed open December 2026 event.
- **Govt**: SIH 2026 registration is closed and its finale is offline. MyGov Innovate shows only a startup challenge (AMRUT 2.0 water challenge, not a hackathon). I found no confirmed open IndiaAI or AICTE student challenge.
- Validated the output with a tsx script that imports `HackathonList` from `lib/schema`. Result: VALID 13. ids, registration URLs and name+organizer are all unique, and there are 0 past deadlines.

## Blocked or unusable sources
- Devpost pages through WebFetch (403). Worked around with curl.
- hack2skill.com (client-rendered, empty).
- HackerEarth challenge pages through curl (empty body). WebFetch gave sparse data.

## Decisions
- Unstop `isPaid: false` plus explicit "Free" text in the description → fee amount 0. Devfolio events with no fee statement → amount null.
- Deadlines are in IST. Devfolio `reg_ends_at` 18:29Z counts as the same IST day. WoC 6.0 closes at 2026-12-31 00:00 IST, so I recorded the deadline as 2026-12-30. Devpost deadlines use the organiser's date (Codegeist 12:00 PST on Dec 22; Deck the Pixels 4pm EST on Dec 7).
- WoC 6.0: Devfolio's end date (Jan 20) conflicts with the FAQ ("3 months, Jan–Mar"), so I set `endDate` to null.
- Online-first events with an offline finale (Shaastra Programming Contest and Pixels To Prognosis, both with IIT Madras finals) stay mode "online". The finale is noted in `eligibility`.

## Skipped and why
- HackZ'26 (CEG Guindy, Unstop): the online ideathon round runs to Dec 15, but the 24h final is offline at CEG Chennai on Jan 29–30, 2027. This is a Tamil Nadu hybrid event, so it belongs to the TN researcher. Flagged to the orchestrator.
- HackSprint 3.0 (KAHE Coimbatore, Devfolio): online prelims with an offline final in Coimbatore. TN hybrid, left for the TN researcher.
- Inceptrix 3.0 (Jain University, Devpost): has an on-ground final in Bengaluru with a ₹1,000 fee for shortlisted teams. Belongs to the other-state region.
- Codathon "#1 Global Coding Contest" (listed under IIT Bombay but "presented by Forge & Ship"): the organiser attribution is doubtful.
- Great Indian Hackathon 2026 (Internshala): the page is marked Closed, it is paid, and there is no real registration URL.
- AUreka (AU Bank), Hurix and Cepheid (HackerEarth): hiring challenges with no deadline, fee or eligibility shown. AUreka also started before today.
- Hackfinity27 (Devfolio): the description is "To be done", so details can't be confirmed.
- Craft N Code (IIIT Bhubaneswar): split into state-specific listings with only 0–1 registrations each.
- Many template-style "National Hackathon" listings from BuildX, HackWithPune and Proton Solutions: low-confidence organisers. Only CodePulse 48 (WeCodeCoders) was kept, because its page states dates, fee, prize and tracks explicitly.
- Devpost global events (QNX, AWS MSP, Reddit and others): not India-focused, and not checked because of the search budget.
- SIH 2026, MyGov, IndiaAI: nothing open and online found.

## Reliability notes
- Unstop and Devfolio data came from their public JSON APIs, which serve the same content as the event pages. I did not render the HTML pages.
- promptwaves (jsmyn.labs) and CodePulse 48 (WeCodeCoders) are small or unknown organisers.
- The AWS Winter League is run by a student community at RGUKT Nuzvid, not by AWS itself.
