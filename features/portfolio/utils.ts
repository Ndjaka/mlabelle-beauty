import type { PortfolioItem, PortfolioSaveInput } from '@/types/portfolio'
import { UNCATEGORIZED_SERVICE_CATEGORY_NAME } from '@/features/services/utils'

export const PORTFOLIO_BUCKET = 'portfolio-images'
export const PORTFOLIO_IMAGE_MAX_BYTES = 5 * 1024 * 1024
export const PORTFOLIO_TITLE_MAX_LENGTH = 120
export const PORTFOLIO_DESCRIPTION_MAX_LENGTH = 1000
export const PORTFOLIO_PAGE_SIZE = 12
export const PORTFOLIO_HOME_LIMIT = 6
export const PORTFOLIO_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const IMAGE_PATH_PATTERN = /^([0-9a-f-]{36})\/([0-9a-f-]{36})\.(jpg|png|webp)$/

export function isPortfolioId(id: unknown): id is string {
  return typeof id === 'string' && UUID_PATTERN.test(id)
}

export function isPortfolioImagePath(path: unknown, itemId: string): path is string {
  if (typeof path !== 'string') return false
  const match = IMAGE_PATH_PATTERN.exec(path)
  return !!match && match[1] === itemId && isPortfolioId(match[1]) && isPortfolioId(match[2])
}

export function validatePortfolioImage(file: { type: string; size: number }): string | null {
  if (!PORTFOLIO_IMAGE_TYPES.some((type) => type === file.type)) return 'Formats acceptés : JPG, PNG ou WebP.'
  if (!Number.isFinite(file.size) || file.size <= 0) return 'Le fichier image est vide ou invalide.'
  if (file.size > PORTFOLIO_IMAGE_MAX_BYTES) return 'L’image ne doit pas dépasser 5 Mo.'
  return null
}

export function getPortfolioImageExtension(type: string): string {
  return type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg'
}

export function validatePortfolioFields(input: {
  title: unknown; description: unknown; service_id: unknown; is_published: unknown
}): string | null {
  if (typeof input.title !== 'string' || !input.title.trim()) return 'Le titre est requis.'
  if (input.title.trim().length > PORTFOLIO_TITLE_MAX_LENGTH) return 'Le titre est limité à 120 caractères.'
  if (input.description !== null && typeof input.description !== 'string') return 'La description est invalide.'
  if ((input.description?.trim().length ?? 0) > PORTFOLIO_DESCRIPTION_MAX_LENGTH) return 'La description est limitée à 1 000 caractères.'
  if (input.service_id !== null && !isPortfolioId(input.service_id)) return 'La prestation sélectionnée est invalide.'
  if (typeof input.is_published !== 'boolean') return 'Le statut de publication est invalide.'
  return null
}

export function validatePortfolioInput(input: PortfolioSaveInput): string | null {
  if (!input || !isPortfolioId(input.id)) return 'La réalisation est invalide.'
  const error = validatePortfolioFields(input)
  if (error) return error
  if (!isPortfolioImagePath(input.image_path, input.id)) return 'Veuillez ajouter une photo valide.'
  if (input.expected_updated_at !== null && !isPortfolioVersion(input.expected_updated_at)) return 'La version de la réalisation est invalide.'
  return null
}

export function isPortfolioVersion(version: unknown): version is string {
  return typeof version === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(version) && Number.isFinite(Date.parse(version))
}

export function parsePortfolioPage(value: unknown): number {
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) return 1
  const page = Number(value)
  return Number.isSafeInteger(page) && page <= 100_000 ? page : 1
}

export function getPortfolioBookingPath(item: Pick<PortfolioItem, 'service'>, dateKey: string): string | null {
  const service = item.service
  if (!service?.is_active || !service.category || service.category.name === UNCATEGORIZED_SERVICE_CATEGORY_NAME) return null
  return `/booking/${dateKey}?service_id=${encodeURIComponent(service.id)}`
}
