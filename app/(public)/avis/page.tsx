import type { Metadata } from 'next'

import { PublicReviewsPage } from '@/components/ui/public-reviews/public-reviews-page'
import { parsePublicReviewPage } from '@/features/reviews/public-pagination'
import { getPublishedReviewsPage } from '@/features/reviews/queries'

const PUBLIC_REVIEWS_PAGE_SIZE = 9

export const metadata: Metadata = {
  title: 'Avis clients | Mlabelle Beauty',
  description: 'Découvrez les avis publiés des clientes Mlabelle Beauty.',
}

export const revalidate = 3600

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const page = parsePublicReviewPage(
    typeof params.page === 'string' ? params.page : undefined
  )
  const paginatedReviews = await getPublishedReviewsPage({
    page,
    pageSize: PUBLIC_REVIEWS_PAGE_SIZE,
  })

  return (
    <PublicReviewsPage
      currentPage={page}
      pageSize={PUBLIC_REVIEWS_PAGE_SIZE}
      reviews={paginatedReviews.data}
      total={paginatedReviews.total}
    />
  )
}
