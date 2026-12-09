'use server'

import { revalidatePath } from 'next/cache'
import { getCurrentAuthUser } from '@/features/auth/queries'
import { isAdminUser } from '@/features/auth/utils'
import { deletePortfolioItem, movePortfolioItem, savePortfolioItem, setPortfolioPublished } from './mutations'
import { removeUnusedPortfolioImage } from './image-mutations'
import { isPortfolioId, isPortfolioImagePath, isPortfolioVersion, validatePortfolioInput } from './utils'
import type { PortfolioActionResult, PortfolioSaveInput } from '@/types/portfolio'

export async function savePortfolioAction(input: PortfolioSaveInput): Promise<PortfolioActionResult> {
  const invalid = validatePortfolioInput(input)
  if (invalid) return { success: false, error: invalid }
  return adminPortfolioAction(() => savePortfolioItem(input))
}

export async function deletePortfolioAction(id: string, version: string): Promise<PortfolioActionResult> {
  if (!isPortfolioId(id) || !isPortfolioVersion(version)) return invalidItem()
  return adminPortfolioAction(() => deletePortfolioItem(id, version))
}

export async function publishPortfolioAction(id: string, version: string, published: boolean): Promise<PortfolioActionResult> {
  if (!isPortfolioId(id) || !isPortfolioVersion(version) || typeof published !== 'boolean') return invalidItem()
  return adminPortfolioAction(() => setPortfolioPublished(id, version, published))
}

export async function movePortfolioAction(id: string, direction: 'up' | 'down'): Promise<PortfolioActionResult> {
  if (!isPortfolioId(id) || !['up', 'down'].includes(direction)) return invalidItem()
  return adminPortfolioAction(() => movePortfolioItem(id, direction))
}

export async function discardPortfolioImageAction(id: string, path: string): Promise<PortfolioActionResult> {
  if (!isPortfolioId(id) || !isPortfolioImagePath(path, id)) return invalidItem()
  return adminPortfolioAction(() => removeUnusedPortfolioImage(path))
}

async function adminPortfolioAction(operation: () => Promise<string | void>): Promise<PortfolioActionResult> {
  try {
    const user = await getCurrentAuthUser()
    if (!isAdminUser(user)) return { success: false, error: 'Votre session admin a expiré. Reconnectez-vous.' }
    const warning = await operation()
    revalidatePath('/')
    revalidatePath('/portfolio')
    revalidatePath('/dashboard/portfolio')
    return { success: true, warning: warning || undefined }
  } catch (error) {
    console.error('Portfolio operation failed', error)
    const code = error instanceof Error ? error.message : ''
    const messages: Record<string, string> = {
      PORTFOLIO_CHANGED: 'Cette réalisation a changé. Actualisez la page avant de réessayer.',
      PORTFOLIO_SERVICE_MISSING: 'La prestation sélectionnée n’existe plus. Choisissez une autre prestation.',
      PORTFOLIO_IMAGE_MISSING: 'La photo n’a pas été reçue. Veuillez la sélectionner à nouveau.',
      PORTFOLIO_IMAGE_INVALID: 'La photo doit être au format JPG, PNG ou WebP, entre 1 octet et 5 Mo.',
    }
    return { success: false, error: messages[code] ?? 'Impossible de modifier le portfolio. Veuillez réessayer.' }
  }
}

function invalidItem(): PortfolioActionResult {
  return { success: false, error: 'La réalisation est invalide.' }
}
