-- Time blocks restrict booking start times, independently of service duration.
-- Preserve the existing rows, RLS, triggers and shared advisory lock from 013.
create or replace function public.prevent_booking_during_time_block()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  local_start timestamp;
begin
  if new.status not in ('pending', 'confirmed') then return new; end if;
  -- Existing appointments remain valid, including deposit confirmation.
  if tg_op = 'UPDATE' then
    if old.status in ('pending', 'confirmed')
      and new.starts_at = old.starts_at and new.ends_at = old.ends_at then
      return new;
    end if;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(735104026013::bigint);
  local_start := new.starts_at at time zone 'Europe/Paris';
  if exists (
    select 1 from public.time_blocks as block
    where block.start_date <= local_start::date
      and block.end_date >= local_start::date
      and block.start_time <= local_start::time
      and block.end_time > local_start::time
  ) then
    raise exception 'Booking starts during a time block' using errcode = '23P01';
  end if;
  return new;
end;
$$;

revoke all on function public.prevent_booking_during_time_block() from public, anon, authenticated;
