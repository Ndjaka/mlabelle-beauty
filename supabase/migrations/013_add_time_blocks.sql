-- Daily partial closures on one date or an inclusive date range.
create table public.time_blocks (
  id uuid primary key default gen_random_uuid(),
  start_date date not null,
  end_date date not null,
  start_time time not null,
  end_time time not null,
  reason text,
  created_at timestamptz not null default now(),
  constraint time_blocks_date_order check (start_date <= end_date),
  constraint time_blocks_time_order check (start_time < end_time),
  constraint time_blocks_valid_times check (end_time < time '24:00'),
  constraint time_blocks_minute_precision check (
    extract(second from start_time) = 0 and extract(second from end_time) = 0
  ),
  constraint time_blocks_reason_length check (char_length(reason) <= 300)
);

alter table public.time_blocks enable row level security;
grant select, insert, update, delete on public.time_blocks to authenticated;
grant all on public.time_blocks to service_role;

create policy "Admin manage time_blocks" on public.time_blocks
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create index time_blocks_dates_idx on public.time_blocks (end_date, start_date);

-- Serialize new closures and bookings so a concurrently saved closure cannot
-- be bypassed between the application's availability check and its INSERT.
create function public.lock_time_block_changes()
returns trigger language plpgsql set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(735104026013::bigint);
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create trigger lock_time_block_changes
  before insert or update or delete on public.time_blocks
  for each row execute function public.lock_time_block_changes();

create function public.prevent_booking_during_time_block()
returns trigger language plpgsql security definer set search_path = '' as $$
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
  if exists (
    select 1 from public.time_blocks as block
    cross join lateral pg_catalog.generate_series(
      greatest(block.start_date, (new.starts_at at time zone 'Europe/Paris')::date)::timestamp,
      least(block.end_date, (new.ends_at at time zone 'Europe/Paris')::date)::timestamp,
      interval '1 day'
    ) as day(value)
    where block.start_date <= (new.ends_at at time zone 'Europe/Paris')::date
      and block.end_date >= (new.starts_at at time zone 'Europe/Paris')::date
      and pg_catalog.tstzrange(new.starts_at, new.ends_at, '[)') && pg_catalog.tstzrange(
        (day.value::date + block.start_time) at time zone 'Europe/Paris',
        (day.value::date + block.end_time) at time zone 'Europe/Paris', '[)'
      )
  ) then
    -- Same SQLSTATE as the existing booking overlap constraint.
    raise exception 'Booking overlaps a time block' using errcode = '23P01';
  end if;
  return new;
end;
$$;

revoke all on function public.lock_time_block_changes() from public, anon, authenticated;
revoke all on function public.prevent_booking_during_time_block() from public, anon, authenticated;

create trigger prevent_booking_during_time_block
  before insert or update of starts_at, ends_at, status on public.bookings
  for each row execute function public.prevent_booking_during_time_block();
