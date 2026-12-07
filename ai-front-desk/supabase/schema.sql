-- Run once in the Supabase SQL editor. Bookings, leads and emergency hand-offs from the AI front desk.
create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('booking','lead','emergency')),
  name text not null,
  phone text not null,
  city text,
  service text,
  preferred_time text,
  summary text not null default '',
  language text,
  status text not null default 'new',
  session_id text
);
create index if not exists tickets_session_idx on public.tickets (session_id, kind, created_at desc);
create index if not exists tickets_created_idx on public.tickets (created_at desc);
-- Only the server (service role key) reads/writes. No public access.
alter table public.tickets enable row level security;
