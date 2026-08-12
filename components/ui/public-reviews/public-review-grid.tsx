import { HomeReviewCard } from '@/components/ui/home/home-review-card'
import type { PublicReview } from '@/types/review'

type PublicReviewGridProps = {
  reviews: PublicReview[]
}

export function PublicReviewGrid({ reviews }: PublicReviewGridProps) {
  if (reviews.length === 0) {
    return (
      <div className="border border-white/12 bg-white/[0.045] px-6 py-12 text-center text-sm text-white/62">
        Aucun avis publié pour le moment.
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {reviews.map((review) => (
        <HomeReviewCard key={review.id} review={review} />
      ))}
    </div>
  )
}
