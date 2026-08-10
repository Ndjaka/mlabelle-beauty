import { HomeReviewStars } from '@/components/ui/home/home-review-stars'
import type { PublicReview } from '@/types/review'

type HomeReviewCardProps = {
  review: PublicReview
}

export function HomeReviewCard({ review }: HomeReviewCardProps) {
  return (
    <article className="relative flex min-h-[260px] flex-col overflow-hidden border border-white/14 bg-white/[0.045] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.18)] transition-colors hover:border-[#d99a76]/45 sm:p-7">
      <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[#d99a76]/10 blur-2xl" />

      <div className="relative flex flex-col gap-4">
        <div className="min-w-0">
          <p className="truncate font-serif text-[26px] leading-tight text-white">{review.client_name}</p>
          {review.service && (
            <p className="mt-2 truncate whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.18em] text-[#d99a76]">
              {review.service.name}
            </p>
          )}
        </div>

        <HomeReviewStars rating={review.rating} />
      </div>

      <blockquote className="relative mt-7 flex-1 border-l border-[#d99a76]/45 pl-4">
        <p className="font-serif text-[18px] leading-8 text-white/82">
          “{review.comment}”
        </p>
      </blockquote>
    </article>
  )
}
