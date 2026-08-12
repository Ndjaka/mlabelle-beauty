import { Button } from '@/components/ui/button'
import { HomeReviewCard } from '@/components/ui/home/home-review-card'
import { HomeSectionHeading } from '@/components/ui/home/home-section-heading'
import type { PublicReview } from '@/types/review'

type HomeReviewsProps = {
  reviews: PublicReview[]
}

export function HomeReviews({ reviews }: HomeReviewsProps) {
  if (reviews.length === 0) return null

  return (
    <section id="avis" className="scroll-mt-24 bg-[#211310] py-16 text-white sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1120px] px-6 sm:px-10 lg:px-20">
        <div className="mx-auto flex w-full max-w-[980px] flex-col items-center gap-4 text-center">
          <HomeSectionHeading
            className="mx-auto max-w-full whitespace-normal xl:whitespace-nowrap"
            eyebrow="Avis clients"
            title="Elles repartent avec le sourire."
            tone="light"
          />
          <p className="mx-auto w-full max-w-[720px] text-center text-[13px] leading-6 text-white/58">
            Des retours publiés après validation, pour montrer les expériences qui reflètent le soin Mlabelle Beauty.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {reviews.map((review) => (
            <HomeReviewCard key={review.id} review={review} />
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Button
            href="/avis"
            variant="outline"
            className="border-white/30 text-white hover:border-[#d99a76] hover:text-white"
          >
            Voir tous les avis
          </Button>
        </div>
      </div>
    </section>
  )
}
