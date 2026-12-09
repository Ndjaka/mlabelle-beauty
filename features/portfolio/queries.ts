import 'server-only'
import { createServerClient } from '@/lib/supabase/server'
import { PORTFOLIO_BUCKET, PORTFOLIO_PAGE_SIZE } from './utils'
import type { PortfolioItem, PortfolioPageData, PortfolioRecord, PortfolioService } from '@/types/portfolio'

const PORTFOLIO_SELECT = 'id, title, description, image_path, service_id, is_published, sort_order, created_at, updated_at, service:services(id, name, is_active, category:service_categories(name))'
const SIGNED_IMAGE_LIFETIME_SECONDS = 3600
type PortfolioRow = PortfolioRecord & { service: PortfolioService | null }

export async function getPortfolioPage(page: number, publishedOnly: boolean): Promise<PortfolioPageData> {
  const supabase = await createServerClient()
  let query = supabase.from('portfolio_items').select(PORTFOLIO_SELECT, { count: 'exact' })
  if (publishedOnly) query = query.eq('is_published', true)
  const from = (page - 1) * PORTFOLIO_PAGE_SIZE
  const { data, error, count } = await query.order('sort_order').range(from, from + PORTFOLIO_PAGE_SIZE - 1)
  if (error) throw new Error(error.message)
  const total = count ?? 0
  const lastPage = Math.max(1, Math.ceil(total / PORTFOLIO_PAGE_SIZE))
  if (page > lastPage) return getPortfolioPage(lastPage, publishedOnly)
  return { items: await addSignedImages(data ?? []), total, page }
}

export async function getPublishedPortfolioItems(limit: number): Promise<PortfolioItem[]> {
  const supabase = await createServerClient()
  const { data, error } = await supabase.from('portfolio_items').select(PORTFOLIO_SELECT)
    .eq('is_published', true).order('sort_order').limit(limit)
  if (error) throw new Error(error.message)
  return addSignedImages(data ?? [])
}

export async function getPortfolioServiceOptions(): Promise<PortfolioService[]> {
  const supabase = await createServerClient()
  const { data, error } = await supabase.from('services')
    .select('id, name, is_active, category:service_categories(name)').order('name')
  if (error) throw new Error(error.message)
  return data ?? []
}

async function addSignedImages(rows: PortfolioRow[]): Promise<PortfolioItem[]> {
  if (!rows.length) return []
  const supabase = await createServerClient()
  const { data, error } = await supabase.storage.from(PORTFOLIO_BUCKET)
    .createSignedUrls(rows.map((item) => item.image_path), SIGNED_IMAGE_LIFETIME_SECONDS)
  if (error) throw new Error(error.message)
  const urls = new Map((data ?? []).map((image) => [image.path, image.signedUrl]))
  return rows.map((item) => ({ ...item, image_url: urls.get(item.image_path) ?? '' }))
}
