# DEV OS 25.0 - Official Birthday Website Blueprint

A mobile-first interactive birthday game website with a playful "software update + mission dashboard" vibe.

## Features

- Avenger-style opening with launch sequence
- Mission dashboard and progress tracker
- Character stats, bug reports, confidential investigation file
- Easter eggs (Royal Enfield multi-click, Brown Shirt, Avengers, Age 25)
- Mission completion final reward page
- Optional Neon database event logging
- Vercel-ready Next.js deployment

## Tech Stack

- Next.js (App Router, TypeScript)
- Tailwind CSS v4
- Neon Postgres (`@neondatabase/serverless`)
- Zod request validation

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy env and fill Neon URL:

```bash
copy .env.example .env.local
```

3. Run dev server:

```bash
npm run dev
```

Open `http://localhost:3000` on phone browser (same network) or desktop emulator.

## Neon DB Setup (Free)

1. Create a free Neon project.
2. Copy pooled connection string.
3. Set `DATABASE_URL` in `.env.local`.
4. Events table is auto-created on first API call.

## API Routes

- `POST /api/events` logs interactions
- `GET /api/summary` returns top event counters for Live Ops panel

## Deploy to Vercel

1. Push this project to GitHub.
2. Import repo in Vercel.
3. Add `DATABASE_URL` in Vercel environment variables.
4. Deploy.

## Notes

- If `DATABASE_URL` is missing, site still works and logging gracefully skips.
- Designed for phone-first layout (`max-width: 460px`).
