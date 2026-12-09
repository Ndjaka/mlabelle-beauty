import 'server-only'
import { createServerClient } from '@/lib/supabase/server'
import { assertPortfolioImageExists, cleanPortfolioImage } from './image-mutations'
import type { PortfolioSaveInput } from '@/types/portfolio'

export async function savePortfolioItem(input: PortfolioSaveInput): Promise<string | undefined> {
  const supabase = await createServerClient()
  await assertPortfolioImageExists(input.image_path)
  const values = {
    title: input.title.trim(), description: input.description?.trim() || null,
    service_id: input.service_id, image_path: input.image_path, is_published: input.is_published,
  }
  if (input.expected_updated_at === null) {
    const { error } = await supabase.from('portfolio_items').insert({ id: input.id, ...values })
    if (error) throw new Error(error.code === '23503' ? 'PORTFOLIO_SERVICE_MISSING' : error.message)
    return undefined
  }
  const { data: previous, error: readError } = await supabase.from('portfolio_items')
    .select('image_path').eq('id', input.id).eq('updated_at', input.expected_updated_at).maybeSingle()
  if (readError) throw new Error(readError.message)
  if (!previous) throw new Error('PORTFOLIO_CHANGED')
  const { data, error } = await supabase.from('portfolio_items').update(values)
    .eq('id', input.id).eq('updated_at', input.expected_updated_at).select('id').maybeSingle()
  if (error) throw new Error(error.code === '23503' ? 'PORTFOLIO_SERVICE_MISSING' : error.message)
  if (!data) throw new Error('PORTFOLIO_CHANGED')
  return cleanPortfolioImage(previous.image_path !== input.image_path ? previous.image_path : null)
}

export async function deletePortfolioItem(id: string, version: string): Promise<string | undefined> {
  const supabase = await createServerClient()
  const { data, error } = await supabase.from('portfolio_items').delete()
    .eq('id', id).eq('updated_at', version).select('image_path').maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) throw new Error('PORTFOLIO_CHANGED')
  return cleanPortfolioImage(data.image_path)
}

export async function setPortfolioPublished(id: string, version: string, published: boolean): Promise<void> {
  const supabase = await createServerClient()
  const { data, error } = await supabase.from('portfolio_items').update({ is_published: published })
    .eq('id', id).eq('updated_at', version).select('id').maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) throw new Error('PORTFOLIO_CHANGED')
}

export async function movePortfolioItem(id: string, direction: 'up' | 'down'): Promise<void> {
  const supabase = await createServerClient()
  const { error } = await supabase.rpc('move_portfolio_item', { item_id: id, direction })
  if (error) throw new Error(error.message)
}
