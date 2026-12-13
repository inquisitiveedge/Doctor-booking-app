-- Let the server (secret key = service_role) use the staff tables.
-- New Supabase projects don't grant table access to API roles automatically.
-- Run once in the Supabase dashboard -> SQL Editor, after 0002_staff_queue.sql.
-- The public (anon) role still gets nothing.

-- Staff queue: read bookings, change status only.
grant select on public.bookings to service_role;
grant update (status, status_at) on public.bookings to service_role;

-- PIN lockout: count attempts and record new ones.
grant select, insert on public.staff_login_attempts to service_role;
