-- Run only against an isolated test database after applying migrations 001–014.
-- Example: psql "$TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/time-blocks.sql
-- All fixtures are rolled back; never use the production database for tests.
begin;

insert into public.service_categories (id, name)
values ('d9200000-0000-0000-0000-000000000001', 'Test time blocks');
insert into public.services (id, category_id, name, duration_minutes, price_cents)
values ('d9200000-0000-0000-0000-000000000002', 'd9200000-0000-0000-0000-000000000001', 'Test service', 60, 1000);

-- A closure must not cancel an appointment that was booked earlier.
insert into public.bookings (id, service_id, client_name, client_email, starts_at, ends_at, status)
values ('d9200000-0000-0000-0000-000000000003', 'd9200000-0000-0000-0000-000000000002',
  'Test client', 'test@example.com', '2026-12-14 11:00+01', '2026-12-14 12:00+01', 'pending');

insert into public.time_blocks (id, start_date, end_date, start_time, end_time, reason)
values ('d9200000-0000-0000-0000-000000000004', '2026-12-12', '2026-12-16', '10:00', '15:00', 'Private test reason');

create function pg_temp.check_booking(starts timestamptz, ends timestamptz, blocked boolean, booking_status text default 'pending')
returns void language plpgsql as $$
declare booking_id uuid;
begin
  begin
    insert into public.bookings (service_id, client_name, client_email, starts_at, ends_at, status)
    values ('d9200000-0000-0000-0000-000000000002', 'Test', 'test@example.com', starts, ends, booking_status)
    returning id into booking_id;
  exception when exclusion_violation then
    if not blocked then raise exception 'Unexpected overlap rejection: %', starts; end if;
    return;
  end;
  if blocked then raise exception 'Expected booking rejection: %', starts; end if;
  delete from public.bookings where id = booking_id;
end;
$$;

-- Inclusive first/last dates and exact daily start/end boundaries.
select pg_temp.check_booking('2026-12-12 10:00+01', '2026-12-12 11:00+01', true);
select pg_temp.check_booking('2026-12-16 14:30+01', '2026-12-16 15:30+01', true);
select pg_temp.check_booking('2026-12-12 14:59:59+01', '2026-12-12 16:00+01', true);

-- Starts before the block remain allowed, even if the appointment crosses it.
select pg_temp.check_booking('2026-12-12 09:30+01', '2026-12-12 10:30+01', false);
select pg_temp.check_booking('2026-12-12 09:59+01', '2026-12-12 13:29+01', false);
select pg_temp.check_booking('2026-12-12 09:00+01', '2026-12-12 16:00+01', false);
select pg_temp.check_booking('2026-12-11 23:00+01', '2026-12-12 11:00+01', false);

-- Adjacent appointments and dates outside the period remain possible.
select pg_temp.check_booking('2026-12-12 09:00+01', '2026-12-12 10:00+01', false);
select pg_temp.check_booking('2026-12-12 15:00+01', '2026-12-12 16:00+01', false);
select pg_temp.check_booking('2026-12-11 10:00+01', '2026-12-11 11:00+01', false);
select pg_temp.check_booking('2026-12-17 10:00+01', '2026-12-17 11:00+01', false);
select pg_temp.check_booking('2026-12-12 10:00+01', '2026-12-12 11:00+01', false, 'cancelled');

-- Full-duration overlap with an existing booking is still forbidden.
insert into public.bookings (id, service_id, client_name, client_email, starts_at, ends_at, status)
values ('d9200000-0000-0000-0000-000000000005', 'd9200000-0000-0000-0000-000000000002',
  'Test', 'test@example.com', '2026-12-12 15:00+01', '2026-12-12 16:00+01', 'confirmed');
select pg_temp.check_booking('2026-12-12 09:00+01', '2026-12-12 16:00+01', true);
select pg_temp.check_booking('2026-12-12 16:00+01', '2026-12-12 17:00+01', false);
delete from public.bookings where id = 'd9200000-0000-0000-0000-000000000005';

-- Existing appointments may still be confirmed and cancelled.
update public.bookings set status = 'confirmed' where id = 'd9200000-0000-0000-0000-000000000003';
do $$ begin
  if (select status from public.bookings where id = 'd9200000-0000-0000-0000-000000000003') <> 'confirmed' then
    raise exception 'Existing booking was not preserved';
  end if;
  begin
    update public.bookings set starts_at = '2026-12-13 10:00+01', ends_at = '2026-12-13 11:00+01'
    where id = 'd9200000-0000-0000-0000-000000000003';
    raise exception 'Rescheduling into a closure should fail';
  exception when exclusion_violation then null;
  end;
end $$;
-- Rescheduling before the block is allowed even if the new end crosses it.
update public.bookings set starts_at = '2026-12-13 09:30+01', ends_at = '2026-12-13 11:00+01'
where id = 'd9200000-0000-0000-0000-000000000003';
update public.bookings set status = 'cancelled' where id = 'd9200000-0000-0000-0000-000000000003';
update public.bookings set starts_at = '2026-12-13 10:00+01', ends_at = '2026-12-13 11:00+01'
where id = 'd9200000-0000-0000-0000-000000000003';
do $$ begin
  begin
    update public.bookings set status = 'pending' where id = 'd9200000-0000-0000-0000-000000000003';
    raise exception 'Reactivating a booking starting inside a block should fail';
  exception when exclusion_violation then null;
  end;
end $$;

-- RLS hides private reasons from non-admin users and rejects their writes.
set local role authenticated;
select set_config('request.jwt.claims', '{"app_metadata":{"role":"client"}}', true);
do $$ begin
  if exists (select 1 from public.time_blocks) then raise exception 'Private closures leaked'; end if;
  begin
    insert into public.time_blocks (start_date, end_date, start_time, end_time)
    values ('2026-12-20', '2026-12-20', '10:00', '15:00');
    raise exception 'Non-admin closure insert should fail';
  exception when insufficient_privilege then null;
  end;
end $$;

select set_config('request.jwt.claims', '{"app_metadata":{"role":"admin"}}', true);
do $$ begin
  if (select count(*) from public.time_blocks) <> 1 then raise exception 'Admin cannot read closures'; end if;
end $$;
-- Also verifies that trigger execution works with revoked direct function grants.
insert into public.time_blocks (start_date, end_date, start_time, end_time)
values ('2026-12-20', '2026-12-20', '10:00', '15:00');
delete from public.time_blocks where start_date = '2026-12-20';
reset role;

-- A block need not align with the 15-minute booking grid.
insert into public.time_blocks (start_date, end_date, start_time, end_time)
values ('2026-12-18', '2026-12-18', '16:32', '18:00');
select pg_temp.check_booking('2026-12-18 16:30+01', '2026-12-18 19:00+01', false);
select pg_temp.check_booking('2026-12-18 16:32+01', '2026-12-18 17:32+01', true);
select pg_temp.check_booking('2026-12-18 17:45+01', '2026-12-18 18:45+01', true);
select pg_temp.check_booking('2026-12-18 18:00+01', '2026-12-18 19:00+01', false);

-- A daily closure follows Paris local hours through daylight saving changes.
insert into public.time_blocks (start_date, end_date, start_time, end_time)
values ('2027-03-27', '2027-03-29', '10:00', '15:00');
select pg_temp.check_booking('2027-03-27 09:00Z', '2027-03-27 10:00Z', true);
select pg_temp.check_booking('2027-03-28 08:00Z', '2027-03-28 09:00Z', true);
select pg_temp.check_booking('2027-03-28 07:45Z', '2027-03-28 09:00Z', false);
select pg_temp.check_booking('2027-03-28 13:00Z', '2027-03-28 14:00Z', false);

delete from public.time_blocks where id = 'd9200000-0000-0000-0000-000000000004';
select pg_temp.check_booking('2026-12-12 10:00+01', '2026-12-12 11:00+01', false);
rollback;
