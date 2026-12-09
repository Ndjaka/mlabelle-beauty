---
name: architecture
description: Use this skill when creating new files, new folders, new features, or when deciding where to place a piece of code. It defines the folder structure and the responsibility of each layer in the application.
---

# Architecture — Hair Salon Booking App

## Folder Structure
```
/
├── app/                        # Next.js App Router — routes only
│   ├── (public)/               # Public routes (no auth required)
│   │   ├── page.tsx            # Landing / booking page
│   │   └── booking/
│   │       └── [date]/
│   │           └── page.tsx    # Slot selection for a given date
│   ├── (dashboard)/            # Protected routes (hairdresser only)
│   │   ├── layout.tsx          # Auth guard
│   │   ├── dashboard/
│   │   │   └── page.tsx        # Dashboard overview
│   │   ├── agenda/
│   │   │   └── page.tsx        # Full calendar agenda view
│   │   ├── services/
│   │   │   └── page.tsx        # Manage services
│   │   └── schedule/
│   │       └── page.tsx        # Manage availability & days off
│   └── api/                    # API routes (webhooks, server actions)
│
├── components/                 # Reusable, stateless UI components
│   ├── ui/                     # Primitives: Button, Input, Modal...
│   └── layout/                 # Header, Footer, Sidebar...
│
├── features/                   # Business logic, one folder per domain
│   ├── booking/
│   │   ├── actions.ts          # Server Actions
│   │   ├── queries.ts          # Supabase read queries
│   │   ├── mutations.ts        # Supabase write mutations
│   │   └── utils.ts            # Pure functions (slot calculation etc.)
│   ├── dashboard/
│   │   ├── queries.ts          # Aggregated dashboard read model
│   │   └── utils.ts            # Dashboard formatting and mapping helpers
│   ├── services/
│   │   ├── actions.ts
│   │   ├── queries.ts
│   │   └── mutations.ts
│   ├── service-categories/
│   │   ├── actions.ts
│   │   ├── queries.ts
│   │   ├── mutations.ts
│   │   └── utils.ts
│   ├── reviews/
│   │   ├── actions.ts
│   │   ├── invitation-actions.ts     # Admin email request + public submission orchestration
│   │   ├── invitation-queries.ts     # Token-verified public invitation reads
│   │   ├── invitation-mutations.ts   # Trusted review submission and request tracking
│   │   ├── invitation-utils.ts       # Eligibility and public form validation
│   │   ├── queries.ts
│   │   ├── mutations.ts
│   │   └── utils.ts
│   ├── schedule/
│   │   ├── actions.ts
│   │   ├── queries.ts
│   │   └── mutations.ts
│   └── notifications/
│       └── email.ts            # Resend email functions (Confirmations, Reminders, Cancellations)
│
├── hooks/                      # Custom React hooks
│   ├── use-available-slots.ts
│   └── use-bookings.ts
│
├── lib/                        # Clients and shared utilities
│   ├── supabase/
│   │   ├── client.ts           # Browser Supabase client
│   │   ├── server.ts           # Server Supabase client
│   │   ├── service-role.ts     # Server-only trusted client for internal token flows
│   │   └── types.ts            # Generated Supabase types (auto-generated)
│   └── resend/
│       └── client.ts           # Resend client instance
│
└── types/                      # Shared TypeScript types
    ├── booking.ts
    ├── service.ts
    └── schedule.ts
```

## Portfolio

- `app/(public)/portfolio/page.tsx` displays published realizations; `/dashboard/portfolio` is protected by the dashboard layout.
- `features/portfolio/queries.ts` reads rows and signs authorized images. Public queries must explicitly filter `is_published = true`, including for an admin browsing the public site.
- `features/portfolio/storage.ts` uploads directly from the authenticated browser to avoid routing 5 MiB files through Server Actions. `image-mutations.ts` verifies Storage metadata server-side and removes only unreferenced objects.
- `features/portfolio/actions.ts` authenticates every write. `mutations.ts` whitelists fields and uses `updated_at` as an optimistic concurrency token.
- Ordering uses the documented `move_portfolio_item` RPC because swapping adjacent positions must be atomic, including across pagination boundaries. The RPC keeps RLS and verifies the admin role.
- Portfolio UI uses a shared native dialog for focus containment, Escape handling and image enlargement. Private signed photographs use `next/image` with `unoptimized` so auth-sensitive images are not stored in the shared image optimizer cache.
- The homepage hero continues to use service photographs through `getHomeHeroService`; the portfolio uses its own published records.

## Layer Responsibilities

### `app/` — Routing only
- Import components and features
- No business logic
- No direct Supabase calls

### `components/` — Pure UI
- No Supabase calls
- No business logic
- Receive data via props only

### `features/` — Business logic
- All Supabase interactions go here
- `queries.ts` → read-only operations
- `mutations.ts` → write operations
- `utils.ts` → pure functions, no side effects (testable)
- `actions.ts` → Server Actions that orchestrate queries + mutations + notifications

### `hooks/` — Client-side state
- Wrap feature queries for React components
- Use `SWR` or `useState` + `useEffect`

### `lib/` — Infrastructure
- Supabase client initialization
- Resend client initialization
- No business logic
- `supabase/service-role.ts` must stay server-only and must only be used by feature-layer code for trusted internal operations that cannot rely on public RLS, such as booking availability checks or token-verified booking confirmation/cancellation.
- Public review submissions use `booking_id + review_token`. The token is verified again in the mutation layer, and booking-owned identity/service data is never accepted from the browser.
