import { HomeSectionHeading } from '@/components/ui/home/home-section-heading'
import { PublicReviewGrid } from '@/components/ui/public-reviews/public-review-grid'
import { PublicReviewPagination } from '@/components/ui/public-reviews/public-review-pagination'
import { PublicReviewsMobileList } from '@/components/ui/public-reviews/public-reviews-mobile-list'
import type { PublicReview } from '@/types/review'

type PublicReviewsPageProps = {
  currentPage: number
  pageSize: number
  reviews: PublicReview[]
  total: number
}

export function PublicReviewsPage({
  currentPage,
  pageSize,
  reviews,
  total,
}: PublicReviewsPageProps) {
  return (
    <main className="flex-grow bg-[#211310] text-white">
      <section className="mx-auto w-full max-w-[1180px] px-6 py-16 sm:px-10 sm:py-20 lg:px-20 lg:py-24">
        <div className="mx-auto flex w-full max-w-[980px] flex-col items-center gap-4 text-center">
          <HomeSectionHeading
            className="mx-auto max-w-full"
            eyebrow="Avis clients"
            title="Ce qu’elles disent de Mlabelle Beauty."
            tone="light"
          />
          <p className="mx-auto w-full max-w-[720px] text-center text-[13px] leading-6 text-white/58">
            Retrouvez les avis publiés après validation, avec les prestations associées quand elles sont renseignées.
          </p>
        </div>

        <div className="mt-10 hidden md:block">
          <PublicReviewGrid reviews={reviews} />
          <PublicReviewPagination
            currentPage={currentPage}
            pageSize={pageSize}
            total={total}
          />
        </div>

        <div className="mt-10 md:hidden">
          <PublicReviewsMobileList
            initialReviews={reviews}
            pageSize={pageSize}
            total={total}
          />
        </div>
      </section>
    </main>
  )
}
