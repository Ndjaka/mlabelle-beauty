import type { Metadata } from 'next'
import { format } from 'date-fns'

import { ServicesCatalog } from '@/components/ui/services/services-catalog'
import { getActiveServices } from '@/features/services/queries'

export const metadata: Metadata = {
  title: 'Prestations | Mlabelle Beauty',
  description: 'Découvrez les prestations Mlabelle Beauty et choisissez votre prochain rendez-vous.',
}

export const revalidate = 3600

export default async function ServicesPage() {
  const services = await getActiveServices()
  const today = format(new Date(), 'yyyy-MM-dd')

  return (
    <main className="flex-grow">
      <ServicesCatalog services={services} today={today} />
    </main>
  )
}
