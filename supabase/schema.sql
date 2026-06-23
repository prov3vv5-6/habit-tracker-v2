-- Habit Tracker — Supabase schema
-- Run this once in your Supabase project: Dashboard → SQL Editor → New query → paste → Run.

-- ─────────────────────────────────────────────────────────────────────────────
-- Tables
-- ─────────────────────────────────────────────────────────────────────────────

-- A board, identified by its shared room code.
create table if not exists public.rooms (
  code        text primary key,
  user_a_name text not null default 'You',
  user_b_name text not null default 'Friend',
  created_at  timestamptz not null default now()
);

-- A habit belongs to one room and one of the two user slots (0 or 1).
-- start_date is the single source of truth for the streak; the day count is
-- always derived on the client as (today - start_date).
create table if not exists public.habits (
  id         uuid primary key default gen_random_uuid(),
  room_code  text not null references public.rooms (code) on delete cascade,
  slot       smallint not null check (slot in (0, 1)),
  name       text not null default '',
  start_date date not null default current_date,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists habits_room_code_idx on public.habits (room_code);

-- ─────────────────────────────────────────────────────────────────────────────
-- Row Level Security
--
-- Security model: the room code IS the shared secret. There is no per-user
-- login, so anyone who knows a code can read and edit that board (which is the
-- intended "share a link with your friend" behaviour). These policies allow the
-- public anon role full access; they do NOT let anyone enumerate codes they
-- don't already know via the app, but treat codes as low-sensitivity.
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.rooms  enable row level security;
alter table public.habits enable row level security;

drop policy if exists "rooms_anon_all"  on public.rooms;
drop policy if exists "habits_anon_all" on public.habits;

create policy "rooms_anon_all"  on public.rooms  for all to anon using (true) with check (true);
create policy "habits_anon_all" on public.habits for all to anon using (true) with check (true);

-- ─────────────────────────────────────────────────────────────────────────────
-- Realtime: broadcast row changes so all clients viewing a room stay in sync.
-- ─────────────────────────────────────────────────────────────────────────────

do $$
begin
  begin
    alter publication supabase_realtime add table public.rooms;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.habits;
  exception when duplicate_object then null;
  end;
end $$;
