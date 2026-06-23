# Habit Tracker V2 — shared, real-time

A two-person habit/streak board that syncs live between you and a friend. Built
with **Next.js 16 (App Router) + TypeScript + Tailwind CSS** and **Supabase**
(Postgres + Realtime) for the shared backend.

You both open the same **room code** and edit one board together. Add unlimited
habits per person, name them, pick a start date or type the day count directly,
and the streak ticks up by one automatically each day. A **Reset** button per
habit (and **Reset all** per person) sets the streak back to today / 0.

## How it works

- The streak's **start date** is the single source of truth. The day count is
  always derived as `today − start_date`, so it self-increments at midnight —
  no cron, no stored counters to drift.
- Editing the **Days** field back-calculates the start date; picking a **date**
  recomputes the days. They stay in sync.
- Every change writes to Supabase and is broadcast over Realtime to everyone
  viewing that room.

## Project structure

```
src/
├── app/
│   ├── layout.tsx              Root layout + metadata
│   ├── page.tsx                Landing: join/create a room
│   └── room/[code]/page.tsx    The shared board (async params)
├── components/
│   ├── RoomJoin.tsx            Room-code entry form
│   ├── RoomBoard.tsx           Board shell + realtime wiring
│   ├── UserPanel.tsx           One person's column
│   └── HabitCard.tsx           A single habit + controls
├── hooks/
│   ├── useRoom.ts              Load + subscribe + optimistic mutators
│   └── useToday.ts             Keeps "today" fresh across midnight
└── lib/
    ├── supabase/client.ts      Browser Supabase client
    ├── dates.ts                Streak/date math
    ├── room.ts                 Room-code normalization
    └── types.ts                Domain types
supabase/
└── schema.sql                  Tables, RLS policies, realtime setup
```

## Setup

### 1. Create a Supabase project

1. Sign up at <https://supabase.com> and create a new project (free tier is fine).
2. Open **SQL Editor → New query**, paste the contents of
   [`supabase/schema.sql`](./supabase/schema.sql), and **Run**.

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in from **Project Settings → Data API / API Keys**:

- `NEXT_PUBLIC_SUPABASE_URL` — your project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — the public anon key

### 3. Run locally

```bash
npm install
npm run dev
```

Open <http://localhost:3000>, enter a room code, and share the resulting link
with your friend.

## Deploying (Vercel)

1. Push this folder to a GitHub repo.
2. Import it at <https://vercel.com/new>.
3. Add the two `NEXT_PUBLIC_SUPABASE_*` environment variables in the Vercel
   project settings.
4. Deploy. Share the live URL + a room code.

> **Note:** Unlike V1, this app needs a Node/serverless host (Vercel, Netlify,
> etc.) because it's a Next.js app — plain GitHub Pages only serves static files
> and can't run it.

## Security model

There is no login. **The room code is the shared secret** — anyone who knows a
code can view and edit that board. That's intentional for a "share a link with a
friend" tool. Pick a code only the two of you would guess, and don't treat the
data as private. If you later want real privacy, add Supabase Auth and tighten
the RLS policies in `schema.sql`.
