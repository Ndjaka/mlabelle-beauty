import { Button } from '@/components/ui/button'
import { HomePortfolioCard } from '@/components/ui/home/home-portfolio-card'
import { HomeSectionHeading } from '@/components/ui/home/home-section-heading'
import type { Service } from '@/types/service'

interface HomePortfolioProps {
  services: Service[]
  today: string
}

export function HomePortfolio({ services, today }: HomePortfolioProps) {
  if (services.length === 0) return null

  return (
    <section id="portfolio" className="scroll-mt-24 bg-[#fffaf4] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1240px] px-6 sm:px-10 lg:px-20">
        <HomeSectionHeading eyebrow="Portfolio" title="Quelques réalisations." />
        <div className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <HomePortfolioCard key={service.id} service={service} today={today} />
          ))}
        </div>
        <div className="mt-9 text-center">
          <Button href="/prestations" variant="outline" className="border-[#b36f55]/45 px-8">
            Explorer les prestations
          </Button>
        </div>
      </div>
    </section>
  )
}
