import { ReviewDesktopTable } from '@/components/ui/dashboard/reviews/review-desktop-table'
import { ReviewMobileCard } from '@/components/ui/dashboard/reviews/review-mobile-card'
import type { Review } from '@/types/review'

type ReviewListProps = {
  deletingId: string | null
  updatingId: string | null
  reviews: Review[]
  onDelete: (review: Review) => void
  onEdit: (review: Review) => void
  onTogglePublished: (review: Review) => void
}

export function ReviewList({
  deletingId,
  updatingId,
  reviews,
  onDelete,
  onEdit,
  onTogglePublished,
}: ReviewListProps) {
  if (reviews.length === 0) {
    return (
      <div className="border border-dashed border-outline-variant bg-background px-4 py-6 text-center text-sm leading-6 text-foreground/55">
        Aucun avis trouvé.
      </div>
    )
  }

  return (
    <>
      <div className="space-y-3 md:hidden">
        {reviews.map((review) => (
          <ReviewMobileCard
            key={review.id}
            isDeleting={deletingId === review.id}
            isUpdating={updatingId === review.id}
            review={review}
            onDelete={onDelete}
            onEdit={onEdit}
            onTogglePublished={onTogglePublished}
          />
        ))}
      </div>
      <ReviewDesktopTable
        deletingId={deletingId}
        reviews={reviews}
        updatingId={updatingId}
        onDelete={onDelete}
        onEdit={onEdit}
        onTogglePublished={onTogglePublished}
      />
    </>
  )
}
