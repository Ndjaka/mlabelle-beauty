create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  client_name text not null check (char_length(btrim(client_name)) between 1 and 120),
  client_email text check (client_email is null or char_length(btrim(client_email)) <= 180),
  rating int2 not null check (rating between 1 and 5),
  comment text not null check (char_length(btrim(comment)) between 5 and 1000),
  service_id uuid references public.services(id) on delete set null,
  booking_id uuid references public.bookings(id) on delete set null,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index reviews_is_published_created_at_idx on public.reviews(is_published, created_at desc);
create index reviews_service_id_idx on public.reviews(service_id);
create index reviews_booking_id_idx on public.reviews(booking_id);

create or replace function public.set_reviews_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger reviews_set_updated_at
before update on public.reviews
for each row
execute function public.set_reviews_updated_at();

alter table public.reviews enable row level security;

create policy "Public read published reviews" on public.reviews
  for select using (is_published = true);

create policy "Auth manage reviews" on public.reviews
  for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
