'use client'

import { useCallback, useEffect, useRef, useState, useTransition } from 'react'

import { HomeReviewCard } from '@/components/ui/home/home-review-card'
import {
  getNextPublicReviewPage,
  hasMorePublicReviews,
} from '@/features/reviews/public-pagination'
import type { PaginatedPublicReviews, PublicReview } from '@/types/review'

type PublicReviewsMobileListProps = {
  initialReviews: PublicReview[]
  pageSize: number
  total: number
}

export function PublicReviewsMobileList({
  initialReviews,
  pageSize,
  total,
}: PublicReviewsMobileListProps) {
  const [reviews, setReviews] = useState(initialReviews)
  const [loadedPage, setLoadedPage] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const sentinelRef = useRef<HTMLDivElement>(null)
  const hasMore = hasMorePublicReviews(reviews.length, total)

  const loadNextPage = useCallback(() => {
    if (isPending || !hasMore) return

    const nextPage = getNextPublicReviewPage(loadedPage)
    setError(null)
    startTransition(async () => {
      try {
        const response = await fetch(`/api/public/reviews?page=${nextPage}&pageSize=${pageSize}`)
        const payload = await response.json() as unknown
        if (!response.ok || !isPaginatedPublicReviews(payload)) {
          throw new Error('PUBLIC_REVIEWS_LOAD_FAILED')
        }

        setReviews((currentReviews) => [
          ...currentReviews,
          ...payload.data.filter(
            (review) => !currentReviews.some((current) => current.id === review.id)
          ),
        ])
        setLoadedPage(nextPage)
      } catch {
        setError('Impossible de charger plus d’avis.')
      }
    })
  }, [hasMore, isPending, loadedPage, pageSize])

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !hasMore) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) loadNextPage()
      },
      { rootMargin: '240px 0px' }
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, loadNextPage])

  return (
    <div className="space-y-4 md:hidden">
      {reviews.map((review) => (
        <HomeReviewCard key={review.id} review={review} />
      ))}

      {reviews.length === 0 && (
        <div className="border border-white/12 bg-white/[0.045] px-6 py-10 text-center text-sm text-white/62">
          Aucun avis publié pour le moment.
        </div>
      )}

      {error && (
        <p className="border border-red-300/25 bg-red-950/25 px-4 py-3 text-sm text-red-100">
          {error}
        </p>
      )}

      <div ref={sentinelRef} className="h-6" aria-hidden="true" />

      <div className="border-t border-white/12 pt-4 text-center">
        {hasMore ? (
          <button
            type="button"
            onClick={loadNextPage}
            disabled={isPending}
            className="w-full border border-white/20 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:border-[#d99a76] disabled:opacity-50"
          >
            {isPending ? 'Chargement...' : 'Charger plus d’avis'}
          </button>
        ) : (
          total > 0 && <p className="text-sm text-white/50">Tous les avis sont affichés.</p>
        )}
      </div>
    </div>
  )
}

function isPaginatedPublicReviews(value: unknown): value is PaginatedPublicReviews {
  if (!value || typeof value !== 'object') return false

  const candidate = value as Partial<PaginatedPublicReviews>
  return Array.isArray(candidate.data) && typeof candidate.total === 'number'
}
