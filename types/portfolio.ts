export interface PortfolioService {
  id: string
  name: string
  is_active: boolean
  category: { name: string } | null
}

export interface PortfolioRecord {
  id: string
  title: string
  description: string | null
  image_path: string
  service_id: string | null
  is_published: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export interface PortfolioItem extends PortfolioRecord {
  image_url: string
  service: PortfolioService | null
}

export type PortfolioInput = Pick<PortfolioRecord,
  'id' | 'title' | 'description' | 'image_path' | 'service_id' | 'is_published'
>

export interface PortfolioSaveInput extends PortfolioInput {
  expected_updated_at: string | null
}

export interface PortfolioPageData {
  items: PortfolioItem[]
  total: number
  page: number
}

export interface PortfolioActionResult {
  success: boolean
  error?: string
  warning?: string
}
