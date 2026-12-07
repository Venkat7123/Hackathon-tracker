# Hackathon Tracker

Hackathons, ideathons and coding contests across India, with Tamil Nadu first. A Claude cloud task refreshes the list every day.

**Sort order**
1. **In Tamil Nadu:** in person or hybrid
2. **Online, from anywhere**
3. **Elsewhere in India:** in person or hybrid in other states

Within each group, the soonest registration deadline comes first. Events whose registration has closed, and events you mark *Not going*, move to the **Archive**.

## Features
- Cards show the name, where, event dates, fee, tracks, a registration-deadline banner (red at 3 days or fewer, saffron at 7 or fewer), and Register and Track buttons.
- **Sign up and sign in.** Sign up with your own name, or with a **team name** and share that name and password with friends. Everyone signed in to the same account shares one list. You stay signed in until you sign out.
- Track any event as Interested, Registered, Submitted or Not going. Statuses are saved to your account in Upstash Redis and shown as an ink stamp on the card. Open tabs pick up teammates' changes within a minute.
- The **Interested** button next to search shows only the shortlisted events.
- **Filters:** mode, closes within, fee, type and state, plus search.

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` / `npm run build` | develop / production build |
| `npm test` | unit tests (Vitest) |
| `npm run typecheck` | `next typegen` + `tsc --noEmit` |
| `npm run validate` | validates `data/*.json` against `lib/schema.ts` |
| `npm run merge` | merges `data/staging/*.json` into the data (`-- --dry-run`, `-- --clean`) |
| `npm run users -- list` | admin: list accounts (also `add`, `passwd`, `remove <name>`); reads `.env.local` |

## Data
- **Events** are in `data/hackathons.json`, validated by the Zod schema in `lib/schema.ts`. Unknown values are `null` and are never guessed.
- **Change history** is in `data/changelog.json`: what each daily run added, updated or closed.
- **Daily update:** researchers write `data/staging/<region>.json`, `npm run merge` deduplicates and merges them, `npm run validate` checks the result, then the change is committed and pushed. Vercel redeploys on push.
- **Sample data:** `data/mock-hackathons.json` is used only when `data/hackathons.json` is empty, or when `USE_MOCK_DATA=1` is set.

## Deploy
Import the GitHub repo on [Vercel](https://vercel.com/new). The framework preset is Next.js and the build command is `npm run build`.

The team login needs two things in the Vercel project:
1. **Storage > Upstash Redis**, connected with no prefix. This sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
2. **Environment variable `SESSION_SECRET`**: a random string of 32 or more characters, used to sign the login cookie. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`.

For local development, `npx vercel env pull .env.local` brings both down. Then open the site and **Sign up**.

## Stack
Next.js 16 (App Router), React 19, Tailwind CSS 4, TypeScript, Zod, Vitest.
