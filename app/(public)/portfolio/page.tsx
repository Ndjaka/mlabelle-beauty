import type { Metadata } from 'next'
import { PortfolioGallery } from '@/components/ui/portfolio/portfolio-gallery'
import { PortfolioPagination } from '@/components/ui/portfolio/portfolio-pagination'
import { getPortfolioPage } from '@/features/portfolio/queries'
import { parsePortfolioPage } from '@/features/portfolio/utils'
import { formatSalonDateKey } from '@/features/booking/salon-time'

export const metadata: Metadata = {
  title: 'Portfolio | Mlabelle Beauty',
  description: 'Découvrez les réalisations de Mlabelle Beauty et trouvez l’inspiration pour votre prochaine coiffure.',
}

export default async function PortfolioPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  const params = await searchParams
  const data = await getPortfolioPage(parsePortfolioPage(params.page), true)
  return (
    <main className="mx-auto w-full max-w-[1240px] flex-grow px-6 py-12 sm:px-10 lg:px-20 lg:py-16">
      <p className="label-caps text-secondary">Le savoir-faire en images</p>
      <h1 className="mt-3 font-serif text-4xl sm:text-5xl">Nos réalisations</h1>
      <p className="mb-9 mt-4 max-w-2xl text-sm leading-7 text-foreground/65">Des coiffures et des mises en beauté réalisées avec soin. Ouvrez une photo pour découvrir les détails et la prestation associée.</p>
      <PortfolioGallery key={data.page} items={data.items} today={formatSalonDateKey(new Date())} />
      <PortfolioPagination page={data.page} total={data.total} basePath="/portfolio" />
    </main>
  )
}
