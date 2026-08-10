import 'server-only'

import { format } from 'date-fns'

import {
  getHomeFeaturedServices,
  getHomePortfolioServices,
} from '@/features/home/utils'
import { getPublishedReviews } from '@/features/reviews/queries'
import { getActiveServices } from '@/features/services/queries'
import type { PublicReview } from '@/types/review'
import type { Service } from '@/types/service'

export interface HomePageData {
  featuredServices: Service[]
  portfolioServices: Service[]
  reviews: PublicReview[]
  today: string
}

export async function getHomePageData(): Promise<HomePageData> {
  const [services, reviews] = await Promise.all([
    getActiveServices(),
    getPublishedReviews(),
  ])

  return {
    featuredServices: getHomeFeaturedServices(services),
    portfolioServices: getHomePortfolioServices(services),
    reviews,
    today: format(new Date(), 'yyyy-MM-dd'),
  }
}
