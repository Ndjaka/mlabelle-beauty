import { ReviewFilters } from '@/components/ui/dashboard/reviews/review-filters'
import { ReviewList } from '@/components/ui/dashboard/reviews/review-list'
import { ReviewPagination } from '@/components/ui/dashboard/reviews/review-pagination'
import type { Review, ReviewPublicationFilter } from '@/types/review'

type ReviewsContentSectionProps = {
  currentPage: number
  currentStatus: ReviewPublicationFilter
  deletingId: string | null
  isPending: boolean
  pageSize: number
  reviews: Review[]
  total: number
  totalPages: number
  updatingId: string | null
  onDelete: (review: Review) => void
  onEdit: (review: Review) => void
  onPageChange: (page: number) => void
  onStatusChange: (status: ReviewPublicationFilter) => void
  onTogglePublished: (review: Review) => void
}

export function ReviewsContentSection({
  currentPage,
  currentStatus,
  deletingId,
  isPending,
  pageSize,
  reviews,
  total,
  totalPages,
  updatingId,
  onDelete,
  onEdit,
  onPageChange,
  onStatusChange,
  onTogglePublished,
}: ReviewsContentSectionProps) {
  return (
    <section className="space-y-4">
      <ReviewFilters statusValue={currentStatus} onStatusChange={onStatusChange} />
      <div className={`border border-outline-variant bg-surface-container-low p-5 transition-opacity md:p-6 ${isPending ? 'opacity-60' : 'opacity-100'}`}>
        <ReviewList
          deletingId={deletingId}
          reviews={reviews}
          updatingId={updatingId}
          onDelete={onDelete}
          onEdit={onEdit}
          onTogglePublished={onTogglePublished}
        />
        <ReviewPagination
          currentPage={currentPage}
          totalPages={totalPages}
          total={total}
          pageSize={pageSize}
          isPending={isPending}
          onPageChange={onPageChange}
        />
      </div>
    </section>
  )
}
