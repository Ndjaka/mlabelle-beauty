'use client'

import { discardPortfolioImageAction, savePortfolioAction } from './actions'
import { uploadPortfolioImage } from './storage'
import { validatePortfolioFields } from './utils'
import type { PortfolioActionResult, PortfolioSaveInput } from '@/types/portfolio'

export async function savePortfolioWithImage(input: PortfolioSaveInput, file: File | null): Promise<PortfolioActionResult> {
  const invalid = validatePortfolioFields(input)
  if (invalid) return { success: false, error: invalid }
  if (!file && !input.image_path) return { success: false, error: 'Veuillez ajouter une photo.' }
  let uploadedPath: string | null = null
  try {
    if (file) {
      const upload = await uploadPortfolioImage(input.id, file)
      if (!upload.success) return upload
      uploadedPath = upload.path
    }
    const result = await savePortfolioAction({ ...input, image_path: uploadedPath ?? input.image_path })
    if (!result.success && uploadedPath) await discardPortfolioImageAction(input.id, uploadedPath)
    return result
  } catch {
    // An interrupted response may hide a successful save; never delete its image blindly.
    return { success: false, error: 'L’enregistrement n’a pas pu être confirmé. Actualisez la page avant de réessayer.' }
  }
}
