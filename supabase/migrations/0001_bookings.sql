-- Version 1: bookings for 15-minute slots, 09:00-17:00 clinic time.
-- Run this once in the Supabase dashboard -> SQL Editor.
--
-- Clinic timezone is hardcoded below as 'Asia/Kolkata'.
-- It MUST match CLINIC_TIMEZONE in .env.local / Vercel.

create table if not exists public.bookings (
  id           uuid primary key default gen_random_uuid(),
  slot_start   timestamptz not null,
  patient_name text not null,
  phone        text not null,
  created_at   timestamptz not null default now(),

  -- THE double-booking guard: Postgres refuses a second row for the same slot,
  -- even if two requests arrive at the same instant.
  constraint bookings_slot_unique unique (slot_start),

  -- Only real slots: on a 15-minute boundary, between 09:00 and 16:45 clinic time.
  constraint bookings_slot_on_grid check (
    extract(second from slot_start) = 0
    and extract(minute from slot_start)::int % 15 = 0
  ),
  constraint bookings_slot_in_hours check (
    (slot_start at time zone 'Asia/Kolkata')::time between time '09:00' and time '16:45'
  ),
  constraint bookings_name_len  check (char_length(btrim(patient_name)) between 1 and 100),
  constraint bookings_phone_fmt check (phone ~ '^\+?[0-9]{7,15}$')
);

-- No direct table access for the public (anon) role. With RLS on and no
-- policies, select/insert/update/delete through the API all return nothing / fail.
alter table public.bookings enable row level security;
revoke all on public.bookings from anon, authenticated;

-- Which slots are taken on a given clinic-local day. Returns times only, no personal data.
create or replace function public.get_booked_slots(p_day date)
returns setof timestamptz
language sql
stable
security definer
set search_path = public
as $$
  select slot_start
  from public.bookings
  where slot_start >= (p_day::timestamp at time zone 'Asia/Kolkata')
    and slot_start <  ((p_day + 1)::timestamp at time zone 'Asia/Kolkata')
  order by slot_start;
$$;

-- Book a slot. The unique constraint above raises SQLSTATE 23505 if it is taken.
create or replace function public.book_slot(p_slot timestamptz, p_name text, p_phone text)
returns uuid
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if p_slot <= now() then
    raise exception 'slot is in the past' using errcode = '22023';
  end if;

  insert into public.bookings (slot_start, patient_name, phone)
  values (p_slot, btrim(p_name), p_phone)
  returning id into v_id;

  return v_id;
end;
$$;

-- Read back one booking for the confirmation page (by its unguessable id).
-- Returns slot time and name only, never the phone number.
create or replace function public.get_booking(p_id uuid)
returns table (slot_start timestamptz, patient_name text)
language sql
stable
security definer
set search_path = public
as $$
  select b.slot_start, b.patient_name from public.bookings b where b.id = p_id;
$$;

revoke all on function public.get_booked_slots(date)            from public;
revoke all on function public.book_slot(timestamptz, text, text) from public;
revoke all on function public.get_booking(uuid)                  from public;
grant execute on function public.get_booked_slots(date)            to anon, authenticated;
grant execute on function public.book_slot(timestamptz, text, text) to anon, authenticated;
grant execute on function public.get_booking(uuid)                  to anon, authenticated;
