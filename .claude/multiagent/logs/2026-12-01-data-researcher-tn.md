# data-researcher (tn), 2026-12-01

Scope: Tamil Nadu events, offline or hybrid only. Output: `data/staging/tn.json` (17 events).

## Method
- About 20 web searches, plus fetches of each event's own page (Unstop AMP pages, Devfolio pages, organiser sites).
- Aggregators used **only for discovery**: techsnap.in (Chennai and Coimbatore city pages), insiderone.in (its `/go/event/<id>` links 302-redirect to the real Unstop listing, which helped find Unstop URLs that search engines don't index), hackathonradar.com, reskilll.com blog. Every field in the output comes from the organiser or platform page, not from aggregator text.
- Unstop full pages are JS-only and returned nothing. Appending `/amp` to the URL returned full details, and all Unstop events were verified that way. `registrationUrl` stores the canonical non-AMP URL.

## Searches tried (summary)
Chennai Dec 2026 hackathons; Shaastra 2027; Unstop Coimbatore; TN national-level Jan 2027; Devfolio Coimbatore/Madurai/Trichy/Vellore; techsnap Coimbatore; Pragyan 2027 NIT Trichy; StartupTN Dec 2026/Jan 2027; Unstop 24-hour TN Feb 2027; knowafest TN 2027; VIT/Kumaraguru/PSG/Amrita Jan 2027; Kairos Sathyabama; DATAXSCAPE Panimalar; Unscripted VIT Chennai; KITE KSRCT; Madurai/Tirunelveli/Trichy/Salem; Chennai Devfolio Jan 2027.

## Blocked or empty
- unstop.com non-AMP pages (JS-only). The `/amp` variant worked.
- eventsapiens.tech and ieeerasvitc.in returned empty content.
- hackathonradar.com hides some listings behind a paywall.

## Skipped and why
- K! Hacks 4.0 (CEG, Anna University): Unstop shows "Registration Closed" (deadline 27 Nov 2026).
- Clash of Commits (IEEE RAS VIT Chennai): deadline 29/30 Nov 2026, closed.
- Reverse Coding X (Shaastra): the Unstop page doesn't confirm an offline round or venue; it looks like an online test.
- DoomForge (VIT Chennai): no venue, and Round 2 mode isn't stated; Round 1 is online.
- Touch Some Grass (Chennai, Devfolio): organiser not named, mode not stated, and the organiser site returned empty.
- Shaastra Aerial Robotics Challenge, BioFusion, ACDC, Rovermaggedon (techsnap, IITM): not verified within budget, and the techsnap dates were inconsistent.
- Chennai Build Day: no venue or organiser confirmed.
- Pragyan 2027 (NIT Trichy) and StartupTN: no 2027 / Dec 2026 hackathon announcement found.
- Health-a-thon, Build with AI, SahAI (Reskilll): online, or no dates. Left for the online researcher.
- Old 2026 editions (PEC Hacks, HackViz, CodeHive, HackNext, QUANTEXA, HackSpora, etc.): all past.

## Decisions on conflicting or unknown fields
- Unstop "DD Mon, 12:00 AM IST" deadlines are stored as the stated date (NeuroHack 12-04, CPP 12-10, Ooty Hacks 12-17, Trivora 12-02). Technically that is the midnight at the start of that day, so the real cutoff may be the previous evening.
- Defy'27: the page shows both 14 Dec and 15 Dec. Stored the earlier date (2026-12-14).
- Unscripted '26: the prelim idea submission closes 11 Dec and "important dates" says 15 Dec. Stored 2026-12-11. The Unstop URL slug is "fourth-wall27", but the page title is Unscripted '26.
- HACK.2027: Devfolio shows no date. The Unstop listing says 20 Jan 2027, 8 PM IST, which was used. Techsnap also mentioned 1 Jan; that was ignored.
- TEXUS 2027: the Devfolio page shows no closing date (techsnap says 15 Jan 2027, unconfirmed), so the deadline is null.
- HackSprint 3.0: team size is 3–5 on the official site and 2–5 on Devfolio, so teamSize is null. Fee amount is null because finalists pay a fee to be announced.
- KITE (KSRCT): the page says individual participation, but prizes refer to teams, so teamSize is null.
- Trivora: the Unstop AMP page doesn't show the venue. City Coimbatore comes from three aggregators (techsnap names SNS iHub); venue left null. **Moderate confidence on the city.**
- Shaastra events (Code Conquest, NeuroHack, CPP): the finals are during Shaastra 2027, but no confirmed exact dates were found, so start and end are null.
- Hackcelerate '27 and Makeathon 2027: registration isn't open yet. They're included because startDate is after today, and registrationUrl is the official site.
- Protocol Zero: only the final CTF is onsite (Shiv Nadar University Chennai), so mode is hybrid, endDate 2027-03-13, startDate null.
