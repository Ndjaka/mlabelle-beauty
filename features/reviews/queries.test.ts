import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  getPublishedReviews,
  getPublishedReviewsPage,
} from '@/features/reviews/queries'
import { createServerClient } from '@/lib/supabase/server'

vi.mock('@/lib/supabase/server', () => ({
  createServerClient: vi.fn(),
}))

const PUBLISHED_REVIEW = {
  id: 'review-1',
  client_name: 'Sarah M.',
  rating: 5,
  comment: 'Très bon moment, résultat impeccable.',
  service_id: 'service-1',
  created_at: '2026-08-10T10:00:00.000Z',
  service: {
    id: 'service-1',
    name: 'Brushing',
  },
}

describe('getPublishedReviews', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads only published reviews ordered by newest first', async () => {
    const limit = vi.fn().mockResolvedValue({
      data: [PUBLISHED_REVIEW],
      error: null,
    })
    const order = vi.fn().mockReturnValue({ limit })
    const eq = vi.fn().mockReturnValue({ order })
    const select = vi.fn().mockReturnValue({ eq })
    const from = vi.fn().mockReturnValue({ select })

    vi.mocked(createServerClient).mockResolvedValue(
      { from } as unknown as Awaited<ReturnType<typeof createServerClient>>,
    )

    const reviews = await getPublishedReviews(3)

    expect(from).toHaveBeenCalledWith('reviews')
    expect(eq).toHaveBeenCalledWith('is_published', true)
    expect(order).toHaveBeenCalledWith('created_at', { ascending: false })
    expect(limit).toHaveBeenCalledWith(3)
    expect(reviews).toEqual([PUBLISHED_REVIEW])
  })

  it('throws when the published reviews request fails', async () => {
    const limit = vi.fn().mockResolvedValue({
      data: null,
      error: { message: 'reviews unavailable' },
    })
    const order = vi.fn().mockReturnValue({ limit })
    const eq = vi.fn().mockReturnValue({ order })
    const select = vi.fn().mockReturnValue({ eq })
    const from = vi.fn().mockReturnValue({ select })

    vi.mocked(createServerClient).mockResolvedValue(
      { from } as unknown as Awaited<ReturnType<typeof createServerClient>>,
    )

    await expect(getPublishedReviews()).rejects.toThrow('reviews unavailable')
  })

  it('loads a paginated public reviews page', async () => {
    const range = vi.fn().mockResolvedValue({
      data: [PUBLISHED_REVIEW],
      error: null,
      count: 24,
    })
    const order = vi.fn().mockReturnValue({ range })
    const eq = vi.fn().mockReturnValue({ order })
    const select = vi.fn().mockReturnValue({ eq })
    const from = vi.fn().mockReturnValue({ select })

    vi.mocked(createServerClient).mockResolvedValue(
      { from } as unknown as Awaited<ReturnType<typeof createServerClient>>,
    )

    const reviews = await getPublishedReviewsPage({ page: 2, pageSize: 9 })

    expect(select).toHaveBeenCalledWith(expect.any(String), { count: 'exact' })
    expect(eq).toHaveBeenCalledWith('is_published', true)
    expect(order).toHaveBeenCalledWith('created_at', { ascending: false })
    expect(range).toHaveBeenCalledWith(9, 17)
    expect(reviews).toEqual({ data: [PUBLISHED_REVIEW], total: 24 })
  })
})
