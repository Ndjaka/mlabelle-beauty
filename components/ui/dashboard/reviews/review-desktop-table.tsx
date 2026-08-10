import { Button } from '@/components/ui/button'
import { getReviewStatusLabel } from '@/features/reviews/utils'
import type { Review } from '@/types/review'
import { ReviewStars } from '@/components/ui/dashboard/reviews/review-stars'

type ReviewDesktopTableProps = {
  deletingId: string | null
  updatingId: string | null
  reviews: Review[]
  onDelete: (review: Review) => void
  onEdit: (review: Review) => void
  onTogglePublished: (review: Review) => void
}

export function ReviewDesktopTable({
  deletingId,
  updatingId,
  reviews,
  onDelete,
  onEdit,
  onTogglePublished,
}: ReviewDesktopTableProps) {
  return (
    <div className="hidden overflow-hidden border border-outline-variant bg-background md:block">
      <table className="w-full border-collapse text-left">
        <thead className="bg-primary text-xs uppercase tracking-[0.14em] text-foreground/55">
          <tr>
            <th className="px-5 py-4 font-semibold">Cliente</th>
            <th className="px-5 py-4 font-semibold">Avis</th>
            <th className="px-5 py-4 font-semibold">Statut</th>
            <th className="px-5 py-4 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant">
          {reviews.map((review) => (
            <tr key={review.id} className="align-top">
              <td className="px-5 py-5">
                <p className="font-serif text-xl text-foreground">{review.client_name}</p>
                <p className="mt-1 text-xs font-semibold text-secondary">
                  {review.service?.name ?? 'Avis général'}
                </p>
              </td>
              <td className="max-w-xl px-5 py-5">
                <ReviewStars rating={review.rating} />
                <p className="mt-2 text-sm leading-6 text-foreground/70">{review.comment}</p>
              </td>
              <td className="px-5 py-5">
                <span className="border border-secondary/30 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-secondary">
                  {getReviewStatusLabel(review.is_published)}
                </span>
              </td>
              <td className="px-5 py-5">
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="sm" onClick={() => onEdit(review)}>
                    Modifier
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={updatingId === review.id}
                    onClick={() => onTogglePublished(review)}
                  >
                    {review.is_published ? 'Masquer' : 'Publier'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={deletingId === review.id}
                    onClick={() => onDelete(review)}
                    className="text-red-700 hover:text-red-800"
                  >
                    Supprimer
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
