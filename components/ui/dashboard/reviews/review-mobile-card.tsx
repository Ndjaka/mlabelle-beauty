import { Button } from '@/components/ui/button'
import { getReviewStatusLabel } from '@/features/reviews/utils'
import type { Review } from '@/types/review'
import { ReviewStars } from '@/components/ui/dashboard/reviews/review-stars'

type ReviewMobileCardProps = {
  isDeleting: boolean
  isUpdating: boolean
  review: Review
  onDelete: (review: Review) => void
  onEdit: (review: Review) => void
  onTogglePublished: (review: Review) => void
}

export function ReviewMobileCard({
  isDeleting,
  isUpdating,
  review,
  onDelete,
  onEdit,
  onTogglePublished,
}: ReviewMobileCardProps) {
  return (
    <article className="border border-outline-variant bg-background p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-serif text-xl leading-tight text-foreground">{review.client_name}</p>
          <p className="mt-1 text-xs font-semibold text-secondary">
            {review.service?.name ?? 'Avis général'}
          </p>
        </div>
        <span className="shrink-0 border border-secondary/30 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-secondary">
          {getReviewStatusLabel(review.is_published)}
        </span>
      </div>

      <div className="mt-3">
        <ReviewStars rating={review.rating} />
        <p className="mt-3 text-sm leading-6 text-foreground/70">{review.comment}</p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-outline-variant pt-4">
        <Button variant="outline" size="sm" onClick={() => onEdit(review)}>
          Modifier
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={isUpdating}
          onClick={() => onTogglePublished(review)}
        >
          {review.is_published ? 'Masquer' : 'Publier'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={isDeleting}
          onClick={() => onDelete(review)}
          className="text-red-700 hover:text-red-800"
        >
          Supprimer
        </Button>
      </div>
    </article>
  )
}
