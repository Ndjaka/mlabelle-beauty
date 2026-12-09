import 'server-only'

import { format } from 'date-fns'

import {
  getHomeFeaturedServices,
  getHomeHeroService,
} from '@/features/home/utils'
import { getPublishedReviews } from '@/features/reviews/queries'
import { getActiveServices } from '@/features/services/queries'
import type { PublicReview } from '@/types/review'
import type { Service } from '@/types/service'
import type { PortfolioItem } from '@/types/portfolio'
import { getPublishedPortfolioItems } from '@/features/portfolio/queries'
import { PORTFOLIO_HOME_LIMIT } from '@/features/portfolio/utils'

export interface HomePageData {
  featuredServices: Service[]
  portfolioItems: PortfolioItem[]
  heroService: Service | null
  reviews: PublicReview[]
  today: string
}

export async function getHomePageData(): Promise<HomePageData> {
  const [services, reviews, portfolioItems] = await Promise.all([
    getActiveServices(),
    getPublishedReviews(),
    getPublishedPortfolioItems(PORTFOLIO_HOME_LIMIT),
  ])

  return {
    featuredServices: getHomeFeaturedServices(services),
    portfolioItems,
    heroService: getHomeHeroService(services),
    reviews,
    today: format(new Date(), 'yyyy-MM-dd'),
  }
}
