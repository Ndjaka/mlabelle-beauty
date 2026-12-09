import { Button } from '@/components/ui/button'
import { PortfolioGallery } from '@/components/ui/portfolio/portfolio-gallery'
import { HomeSectionHeading } from '@/components/ui/home/home-section-heading'
import type { PortfolioItem } from '@/types/portfolio'

interface HomePortfolioProps {
  items: PortfolioItem[]
  today: string
}

export function HomePortfolio({ items, today }: HomePortfolioProps) {
  if (items.length === 0) return null

  return (
    <section id="portfolio" className="scroll-mt-24 bg-[#fffaf4] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1240px] px-6 sm:px-10 lg:px-20">
        <HomeSectionHeading eyebrow="Portfolio" title="Quelques réalisations." />
        <div className="mt-9">
          <PortfolioGallery items={items} today={today} />
        </div>
        <div className="mt-9 text-center">
          <Button href="/portfolio" variant="outline" className="border-[#b36f55]/45 px-8">
            Voir tout le portfolio
          </Button>
        </div>
      </div>
    </section>
  )
}
