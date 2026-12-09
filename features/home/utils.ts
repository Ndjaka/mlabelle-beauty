import { isPublicCatalogService } from '@/features/services/utils'
import type { Service } from '@/types/service'

export function getHomeFeaturedServices(
  services: Service[],
  limit = 4
): Service[] {
  return services.filter(isPublicCatalogService).slice(0, limit)
}

export function getHomeHeroService(services: Service[]): Service | null {
  return services.find((service) => isPublicCatalogService(service) && !!service.image_url?.trim()) ?? null
}
