'use client'

import { createBrowserClient } from '@/lib/supabase/client'
import { getPortfolioImageExtension, isPortfolioId, PORTFOLIO_BUCKET, validatePortfolioImage } from './utils'

export async function uploadPortfolioImage(id: string, file: File): Promise<
  { success: true; path: string } | { success: false; error: string }
> {
  const invalid = validatePortfolioImage(file)
  if (!isPortfolioId(id)) return { success: false, error: 'La réalisation est invalide.' }
  if (invalid) return { success: false, error: invalid }
  const path = `${id}/${crypto.randomUUID()}.${getPortfolioImageExtension(file.type)}`
  const supabase = createBrowserClient()
  const { error } = await supabase.storage.from(PORTFOLIO_BUCKET).upload(path, file, {
    contentType: file.type, cacheControl: '3600', upsert: false,
  })
  if (error) return { success: false, error: 'Impossible d’envoyer la photo. Vérifiez votre connexion et votre session.' }
  return { success: true, path }
}
