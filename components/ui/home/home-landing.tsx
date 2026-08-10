import { HomeAbout } from '@/components/ui/home/home-about'
import { HomeFeaturedServices } from '@/components/ui/home/home-featured-services'
import { HomeFinalCta } from '@/components/ui/home/home-final-cta'
import { HomeHero } from '@/components/ui/home/home-hero'
import { HomePortfolio } from '@/components/ui/home/home-portfolio'
import { HomeProcess } from '@/components/ui/home/home-process'
import { HomeReviews } from '@/components/ui/home/home-reviews'
import type { HomePageData } from '@/features/home/queries'

type HomeLandingProps = HomePageData

export function HomeLanding({
  featuredServices,
  portfolioServices,
  reviews,
  today,
}: HomeLandingProps) {
  const heroService = portfolioServices[0]

  return (
    <main className="flex-grow overflow-hidden">
      <HomeHero
        imageLabel={heroService?.name}
        imageUrl={heroService?.image_url}
      />
      <HomeAbout />
      <HomeFeaturedServices services={featuredServices} today={today} />
      <HomePortfolio services={portfolioServices} today={today} />
      <HomeReviews reviews={reviews} />
      <HomeProcess />
      <HomeFinalCta />
    </main>
  )
}
