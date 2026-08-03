import 'server-only'

import { format } from 'date-fns'

import {
  getHomeFeaturedServices,
  getHomePortfolioServices,
} from '@/features/home/utils'
import { getActiveServices } from '@/features/services/queries'
import type { Service } from '@/types/service'

export interface HomePageData {
  featuredServices: Service[]
  portfolioServices: Service[]
  today: string
}

export async function getHomePageData(): Promise<HomePageData> {
  const services = await getActiveServices()

  return {
    featuredServices: getHomeFeaturedServices(services),
    portfolioServices: getHomePortfolioServices(services),
    today: format(new Date(), 'yyyy-MM-dd'),
  }
}
