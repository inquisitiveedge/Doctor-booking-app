-- Staff queue: booking status + PIN login lockout.
-- Run once in the Supabase dashboard -> SQL Editor, after 0001_bookings.sql.

alter table public.bookings
  add column if not exists status text not null default 'booked',
  add column if not exists status_at timestamptz;

alter table public.bookings drop constraint if exists bookings_status_valid;
alter table public.bookings
  add constraint bookings_status_valid check (status in ('booked', 'arrived', 'done', 'no_show'));

-- Every staff PIN attempt, used to lock out guessing.
-- Only the server (secret key) touches this table; the public key has no access.
create table if not exists public.staff_login_attempts (
  id  bigint generated always as identity primary key,
  ip  text not null,
  ok  boolean not null,
  at  timestamptz not null default now()
);
create index if not exists staff_login_attempts_at_idx on public.staff_login_attempts (at);

alter table public.staff_login_attempts enable row level security;
revoke all on public.staff_login_attempts from anon, authenticated;
