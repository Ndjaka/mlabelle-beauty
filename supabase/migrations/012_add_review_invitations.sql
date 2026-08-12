alter table public.bookings
  add column review_token uuid not null default gen_random_uuid(),
  add column review_requested_at timestamptz;

create unique index bookings_review_token_idx
  on public.bookings(review_token);

create unique index reviews_booking_id_unique_idx
  on public.reviews(booking_id)
  where booking_id is not null;
