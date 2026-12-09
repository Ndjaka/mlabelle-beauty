import { describe, expect, it } from 'vitest'

import {
  getHomeFeaturedServices,
  getHomeHeroService,
} from '@/features/home/utils'
import type { Service } from '@/types/service'

const PUBLIC_CATEGORY = { id: 'category-id', name: 'Braids' }

function createService(id: string, imageUrl: string | null = null): Service {
  return {
    id,
    category_id: PUBLIC_CATEGORY.id,
    category: PUBLIC_CATEGORY,
    name: `Prestation ${id}`,
    duration_minutes: 60,
    price_cents: 5_000,
    is_active: true,
    description: null,
    image_url: imageUrl,
  }
}

describe('home utils', () => {
  it('uses the default hero image when no service photograph exists', () => {
    expect(getHomeHeroService([createService('without-image')])).toBeNull()
  })

  it('limits featured services while preserving their order', () => {
    const services = [createService('one'), createService('two'), createService('three')]

    expect(getHomeFeaturedServices(services, 2).map((service) => service.id)).toEqual([
      'one',
      'two',
    ])
  })

  it('excludes uncategorized services from the homepage', () => {
    const uncategorizedService = {
      ...createService('uncategorized'),
      category_id: 'uncategorized-id',
      category: { id: 'uncategorized-id', name: 'Non classée' },
    }

    expect(getHomeFeaturedServices([uncategorizedService])).toEqual([])
  })

  it('keeps the existing first public service photo as the hero image', () => {
    const services = [
      createService('one', 'https://example.com/one.jpg'),
      createService('duplicate', 'https://example.com/one.jpg'),
      createService('without-image'),
      createService('two', 'https://example.com/two.jpg'),
    ]

    expect(getHomeHeroService(services)?.id).toBe('one')
  })
})
