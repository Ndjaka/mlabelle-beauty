import { ReviewsPage } from '@/components/ui/dashboard/reviews/reviews-page'
import { getPaginatedReviews } from '@/features/reviews/queries'
import { parseReviewPublicationFilter } from '@/features/reviews/utils'
import { getAllServices } from '@/features/services/queries'

export const dynamic = 'force-dynamic'

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const parsedPage = typeof params.page === 'string' ? Number.parseInt(params.page, 10) : 1
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1
  const status = parseReviewPublicationFilter(
    typeof params.status === 'string' ? params.status : undefined
  )

  const [paginatedResult, services] = await Promise.all([
    getPaginatedReviews({ page, pageSize: 10, status }),
    getAllServices(1, 500, '', 'all', ''),
  ])

  return (
    <ReviewsPage
      reviews={paginatedResult.data}
      total={paginatedResult.total}
      currentPage={page}
      currentStatus={status}
      services={services.data}
    />
  )
}
