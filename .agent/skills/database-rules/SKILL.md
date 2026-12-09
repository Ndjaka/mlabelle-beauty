---
name: database-rules
description: Use this skill when writing any code that interacts with Supabase or the database. It covers the schema, query patterns, type safety, and security rules that must be followed.
---

# Database Rules — Hair Salon Booking App

## Database: Supabase (PostgreSQL)

---

## Schema

### `services`
| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key, default `gen_random_uuid()` |
| `name` | `text` | e.g. "Coupe femme" |
| `duration_minutes` | `int4` | Duration in minutes |
| `price_cents` | `int4` | Price in euro cents (avoid floats) |
| `is_active` | `bool` | Soft delete |
| `created_at` | `timestamptz` | Default `now()` |
| `category_id` | `uuid` | Required FK → `service_categories.id` |

### `service_categories`
| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `name` | `text` | Unique, case-insensitive category name |
| `created_at` | `timestamptz` | Default `now()` |

### `schedule_rules`
| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `day_of_week` | `int2` | 0 = Sunday … 6 = Saturday |
| `open_time` | `time` | e.g. `09:00` |
| `close_time` | `time` | e.g. `18:00` |
| `is_active` | `bool` | Whether this day is open |

### `days_off`
| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `date` | `date` | Specific closed date |
| `reason` | `text` | Optional label |

### `time_blocks`
| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `start_date`, `end_date` | `date` | Inclusive period; equal for a single date |
| `start_time`, `end_time` | `time` | Daily blocked booking starts in Paris time; start inclusive, end exclusive, minute precision |
| `reason` | `text` | Private optional label, maximum 300 characters |
| `created_at` | `timestamptz` | Default `now()` |

Keep `time_blocks` private with admin-only RLS. Availability queries use the service-role client to select only dates and times, never the reason. Keep the migration's shared advisory lock in both closure-write and booking-check triggers to protect concurrent inserts. Existing booked appointments may still be confirmed or cancelled.

Migration `014_block_booking_start_times_only.sql` checks only the appointment's Paris local start date/time. An appointment starting before a block may continue through it. The exclusion constraint on `bookings` still prevents full-duration overlap with other active appointments. Do not mix `time_blocks` with booking ranges in application availability checks.

### `portfolio_items`

Migration `015_add_portfolio.sql` adds dedicated realizations: `id`, `title` (1–120 trimmed characters), optional `description` (1,000 characters maximum), `image_path`, optional `service_id` (ON DELETE SET NULL), `is_published` (false by default), identity `sort_order`, `created_at`, and trigger-maintained `updated_at`.

- Public readers can select published rows only. Authenticated admins manage all rows.
- `portfolio-images` is a private Storage bucket limited to JPEG, PNG and WebP files up to 5 MiB. Object paths are `<item-uuid>/<file-uuid>.<extension>` and uploads are immutable (no overwrite policy).
- Public Storage SELECT requires a corresponding published realization. Admins can preview drafts. URLs are signed for one hour; an already-issued URL may remain usable until expiry after a photo is hidden.
- Storage DELETE is allowed only for an admin and an unreferenced object. Mutations save/delete the row before cleaning its old image; uncertain network outcomes must not cause blind file deletion.
- Validate stored size/MIME through Storage `info` before persisting a supplied path. Verify the path belongs to the target item.
- The `move_portfolio_item(uuid, text)` RPC is an intentional exception to the general RPC restriction: its advisory lock, row locks and deferred unique sort-order constraint implement atomic swaps. It is invoker-security, admin-only and never disables RLS.
- Test migration/RLS/order behavior only in an isolated database using `supabase/tests/portfolio.sql`.

### `bookings`
| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `service_id` | `uuid` | FK → `services.id` |
| `client_name` | `text` | |
| `client_email` | `text` | |
| `client_phone` | `text` | Optional |
| `starts_at` | `timestamptz` | Booking start datetime |
| `ends_at` | `timestamptz` | Computed: starts_at + duration |
| `status` | `text` | `pending` \| `confirmed` \| `cancelled` |
| `cancel_token` | `uuid` | Used in cancellation emails |
| `created_at` | `timestamptz` | Default `now()` |
| `client_day_before_reminder_sent_at` | `timestamptz` | Tracks J-1 client reminder email |
| `client_two_hours_reminder_sent_at` | `timestamptz` | Tracks 2h-before client reminder email |
| `review_token` | `uuid` | Dedicated token for a post-appointment review link |
| `review_requested_at` | `timestamptz` | Tracks the latest review invitation email |

### `reviews`
| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `client_name` | `text` | Public display name |
| `client_email` | `text` | Optional internal contact, never shown publicly |
| `rating` | `int2` | 1 to 5 |
| `comment` | `text` | Review body |
| `service_id` | `uuid` | Optional FK → `services.id`, set null on delete |
| `booking_id` | `uuid` | Optional FK → `bookings.id`, set null on delete |
| `is_published` | `bool` | Controls public visibility |
| `created_at` | `timestamptz` | Default `now()` |
| `updated_at` | `timestamptz` | Maintained by trigger |

`reviews.booking_id` is unique when present: one booking can produce at most one client review.

---

## Query Rules

### Always use generated types
```ts
// ✅ Correct
import type { Database } from '@/lib/supabase/types'
type Booking = Database['public']['Tables']['bookings']['Row']

// ❌ Never
const booking: any = data
```

### Always handle errors explicitly
```ts
// ✅ Correct
const { data, error } = await supabase.from('bookings').select('*')
if (error) throw new Error(error.message)

// ❌ Never
const { data } = await supabase.from('bookings').select('*')
return data
```

### Server vs Client Supabase
```ts
// In Server Components, Server Actions, API routes:
import { createServerClient } from '@/lib/supabase/server'

// In Client Components:
import { createBrowserClient } from '@/lib/supabase/client'
```

### Service role client

`createServiceRoleClient` from `@/lib/supabase/service-role` is server-only and bypasses RLS.
Use it sparingly, only inside `/features`, for trusted internal operations that must not be publicly readable:
- computing slot availability from private booking times
- computing partial-closure availability from `time_blocks` without exposing private reasons
- reading a booking after verifying `booking_id + cancel_token`
- cancelling a booking after verifying `cancel_token`
- reading and writing a review invitation after verifying `booking_id + review_token`

Never import the service role client into Client Components, public UI components, or broad admin queries that should be protected by RLS.

---

## Security Rules (Row Level Security)

- **`bookings`**: Public INSERT (clients can book). SELECT/UPDATE/DELETE restricted to authenticated user (hairdresser) or matching `cancel_token`.
- **`services`**: Public SELECT. INSERT/UPDATE/DELETE restricted to authenticated user.
- **`service_categories`**: Public SELECT. INSERT/UPDATE/DELETE restricted to an authenticated admin. Deletion is blocked while services reference the category.
- **`reviews`**: Public SELECT only for published reviews. INSERT/UPDATE/DELETE restricted to an authenticated admin.
- **`schedule_rules`**: Public SELECT. INSERT/UPDATE/DELETE restricted to authenticated user.
- **`days_off`**: Public SELECT. INSERT/UPDATE/DELETE restricted to authenticated user.
- **`time_blocks`**: SELECT/INSERT/UPDATE/DELETE restricted to an authenticated admin; trusted availability reads use service role and omit the private reason.

> Always enable RLS on every table. Never disable it.

---

## Forbidden Patterns
- No raw SQL via `supabase.rpc()` unless absolutely necessary and documented
- No `.select('*')` in production queries — always specify columns
- No storing prices as floats — always use integer cents
- No storing dates as strings — always use `timestamptz` or `date`
