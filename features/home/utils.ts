import { isPublicCatalogService } from '@/features/services/utils'
import type { Service } from '@/types/service'

export function getHomeFeaturedServices(
  services: Service[],
  limit = 4
): Service[] {
  return services.filter(isPublicCatalogService).slice(0, limit)
}

export function getHomePortfolioServices(
  services: Service[],
  limit = 6
): Service[] {
  const imageUrls = new Set<string>()

  return services.filter((service) => {
    if (!isPublicCatalogService(service)) return false

    const imageUrl = service.image_url?.trim()
    if (!imageUrl || imageUrls.has(imageUrl) || imageUrls.size >= limit) {
      return false
    }

    imageUrls.add(imageUrl)
    return true
  })
}
