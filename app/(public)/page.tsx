import type { Metadata } from 'next'

import { HomeLanding } from '@/components/ui/home/home-landing'
import { getHomePageData } from '@/features/home/queries'

export const metadata: Metadata = {
  title: 'Mlabelle Beauty | Coiffure & Esthétique',
  description: 'Découvrez Mlabelle Beauty, ses prestations et réservez votre prochain rendez-vous beauté en ligne.',
}

export const revalidate = 3600

export default async function HomePage() {
  const homePageData = await getHomePageData()

  return <HomeLanding {...homePageData} />
}
