import { formatDuration, formatPriceRange } from '@/features/booking/utils'
import { Button } from '@/components/ui/button'
import { ServiceImage } from '@/components/ui/service-image'
import type { Service } from '@/types/service'

interface HomeFeaturedServiceCardProps {
  service: Service
  today: string
}

export function HomeFeaturedServiceCard({
  service,
  today,
}: HomeFeaturedServiceCardProps) {
  const description =
    service.description?.trim() || 'Une prestation réalisée avec soin et adaptée à vos envies.'

  return (
    <article className="group grid min-h-[220px] grid-cols-[96px_1fr] overflow-hidden border border-[#d9c7ba]/60 bg-white shadow-[0_16px_42px_rgba(60,35,26,0.07)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_55px_rgba(60,35,26,0.12)] sm:min-h-[196px] sm:grid-cols-[150px_1fr]">
      <ServiceImage
        imageUrl={service.image_url}
        label={service.name}
        variant="card"
        sizes="(max-width: 640px) 96px, 150px"
        className="h-full min-h-full w-full border-0 object-cover"
      />
      <div className="flex min-w-0 flex-col p-4 sm:p-5">
        <h3 className="font-serif text-[22px] leading-tight text-foreground sm:text-[25px]">
          {service.name}
        </h3>
        <p className="mt-2 text-[12px] leading-5 text-foreground/62 sm:text-[13px]">
          {description}
        </p>
        <div className="mt-auto flex flex-col gap-3 pt-4">
          <div className="flex items-end justify-between gap-2">
            <p className="font-serif text-[16px] leading-tight text-[#9f5f46] sm:text-[19px]">
              {formatPriceRange(service.price_cents, service.price_max_cents)}
            </p>
            <p className="shrink-0 pb-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-foreground/48">
              {formatDuration(service.duration_minutes)}
            </p>
          </div>
          <Button
            href={`/booking/${today}?service_id=${service.id}`}
            size="sm"
            variant="outline"
            aria-label={`Réserver la prestation ${service.name}`}
            className="w-full shrink-0 border-[#b36f55]/40 px-3"
          >
            Réserver
          </Button>
        </div>
      </div>
    </article>
  )
}
