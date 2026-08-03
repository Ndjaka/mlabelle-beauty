import Link from 'next/link'

import { ServiceImage } from '@/components/ui/service-image'
import type { Service } from '@/types/service'

interface HomePortfolioCardProps {
  service: Service
  today: string
}

export function HomePortfolioCard({ service, today }: HomePortfolioCardProps) {
  return (
    <Link
      href={`/booking/${today}?service_id=${service.id}`}
      aria-label={`Découvrir et réserver ${service.name}`}
      className="group relative block aspect-[4/3] overflow-hidden bg-[#eadfd6]"
    >
      <ServiceImage
        imageUrl={service.image_url}
        label={service.name}
        variant="card"
        className="h-full w-full border-0 object-cover transition duration-500 group-hover:scale-[1.035]"
      />
      <div className="absolute inset-0 flex items-end bg-[linear-gradient(0deg,rgba(27,16,13,0.8)_0%,transparent_58%)] p-4 opacity-90 transition group-hover:opacity-100 sm:p-5">
        <div>
          <p className="font-serif text-[21px] leading-tight text-white sm:text-[24px]">
            {service.name}
          </p>
          <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#efb797]">
            Voir la prestation
          </p>
        </div>
      </div>
    </Link>
  )
}
