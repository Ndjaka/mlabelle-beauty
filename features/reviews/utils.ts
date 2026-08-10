import type { CreateReviewInput, ReviewPublicationFilter } from '@/types/review'

const MIN_RATING = 1
const MAX_RATING = 5
const MIN_COMMENT_LENGTH = 5
const MAX_COMMENT_LENGTH = 1000
const MAX_CLIENT_NAME_LENGTH = 120
const MAX_CLIENT_EMAIL_LENGTH = 180

type ReviewFormValues = {
  clientName: string
  clientEmail: string
  rating: string
  comment: string
  serviceId: string
  isPublished: boolean
}

type ReviewFormResult =
  | { success: true; data: CreateReviewInput }
  | { success: false; error: string }

export function buildReviewInputFromFormValues(values: ReviewFormValues): ReviewFormResult {
  const clientName = normalizeText(values.clientName)
  if (!clientName) return { success: false, error: 'Le nom de la cliente est requis.' }
  if (clientName.length > MAX_CLIENT_NAME_LENGTH) {
    return { success: false, error: `Le nom ne doit pas dépasser ${MAX_CLIENT_NAME_LENGTH} caractères.` }
  }

  const rating = Number.parseInt(values.rating, 10)
  if (!Number.isInteger(rating) || rating < MIN_RATING || rating > MAX_RATING) {
    return { success: false, error: 'La note doit être comprise entre 1 et 5.' }
  }

  const comment = normalizeText(values.comment)
  if (comment.length < MIN_COMMENT_LENGTH) {
    return { success: false, error: `Le commentaire doit contenir au moins ${MIN_COMMENT_LENGTH} caractères.` }
  }
  if (comment.length > MAX_COMMENT_LENGTH) {
    return { success: false, error: `Le commentaire ne doit pas dépasser ${MAX_COMMENT_LENGTH} caractères.` }
  }

  const clientEmail = values.clientEmail.trim()
  if (clientEmail.length > MAX_CLIENT_EMAIL_LENGTH) {
    return { success: false, error: `L’e-mail ne doit pas dépasser ${MAX_CLIENT_EMAIL_LENGTH} caractères.` }
  }

  return {
    success: true,
    data: {
      client_name: clientName,
      client_email: clientEmail || null,
      rating,
      comment,
      service_id: values.serviceId || null,
      is_published: values.isPublished,
    },
  }
}

export function parseReviewPublicationFilter(value: string | undefined): ReviewPublicationFilter {
  if (value === 'published' || value === 'hidden') return value

  return 'all'
}

export function getReviewStatusLabel(isPublished: boolean): string {
  return isPublished ? 'Publié' : 'Masqué'
}

export function getNextReviewsPage(currentPage: number): number {
  return currentPage + 1
}

export function hasMoreReviews(loadedCount: number, total: number): boolean {
  return loadedCount < total
}

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ')
}
