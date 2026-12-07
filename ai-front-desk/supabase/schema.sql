-- Optional: run in Supabase SQL editor to make bookings/leads persist.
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
  status text not null default 'new'
);
-- Only the server (service role key) reads/writes. No public access.
alter table public.tickets enable row level security;
