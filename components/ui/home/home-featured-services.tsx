import { Button } from '@/components/ui/button'
import { HomeFeaturedServiceCard } from '@/components/ui/home/home-featured-service-card'
import { HomeSectionHeading } from '@/components/ui/home/home-section-heading'
import type { Service } from '@/types/service'

interface HomeFeaturedServicesProps {
  services: Service[]
  today: string
}

export function HomeFeaturedServices({
  services,
  today,
}: HomeFeaturedServicesProps) {
  if (services.length === 0) return null

  return (
    <section id="prestations" className="scroll-mt-24 bg-[#f7eee5] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1240px] px-6 sm:px-10 lg:px-20">
        <HomeSectionHeading
          eyebrow="Prestations"
          title="Des prestations adaptées à vos envies."
        />
        <div className="mt-9 grid gap-4 lg:grid-cols-2 lg:gap-5">
          {services.map((service) => (
            <HomeFeaturedServiceCard key={service.id} service={service} today={today} />
          ))}
        </div>
        <div className="mt-9 text-center">
          <Button href="/prestations" variant="outline" className="border-[#b36f55]/45 px-8">
            Voir toutes les prestations
          </Button>
        </div>
      </div>
    </section>
  )
}
