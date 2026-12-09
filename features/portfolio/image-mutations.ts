import 'server-only'
import { createServerClient } from '@/lib/supabase/server'
import { PORTFOLIO_BUCKET, validatePortfolioImage } from './utils'

export async function assertPortfolioImageExists(path: string): Promise<void> {
  const supabase = await createServerClient()
  const { data, error } = await supabase.storage.from(PORTFOLIO_BUCKET).info(path)
  if (error || !data) throw new Error('PORTFOLIO_IMAGE_MISSING')
  const invalid = validatePortfolioImage({
    size: data.size ?? data.metadata?.size ?? 0,
    type: data.contentType ?? data.metadata?.mimetype ?? '',
  })
  if (invalid) throw new Error('PORTFOLIO_IMAGE_INVALID')
}

export async function removeUnusedPortfolioImage(path: string): Promise<void> {
  const supabase = await createServerClient()
  const { data: referenced, error: referenceError } = await supabase.from('portfolio_items')
    .select('id').eq('image_path', path).maybeSingle()
  if (referenceError) throw new Error(referenceError.message)
  if (referenced) return
  const { error } = await supabase.storage.from(PORTFOLIO_BUCKET).remove([path])
  if (error) throw new Error(error.message)
}

export async function cleanPortfolioImage(path: string | null): Promise<string | undefined> {
  if (!path) return undefined
  try {
    await removeUnusedPortfolioImage(path)
    return undefined
  } catch (error) {
    console.error('Portfolio image cleanup failed', error)
    return 'L’enregistrement est terminé, mais le nettoyage de l’ancienne photo a échoué.'
  }
}
