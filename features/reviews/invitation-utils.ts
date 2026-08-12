import type { BookingStatus } from '@/types/booking'

const MIN_COMMENT_LENGTH = 5
const MAX_COMMENT_LENGTH = 1000

type ReviewInvitationEligibilityInput = {
  status: BookingStatus
  endsAt: string
  hasExistingReview: boolean
  now?: Date
}

export type PublicReviewSubmission = {
  rating: number
  comment: string
}

type PublicReviewSubmissionResult =
  | { success: true; data: PublicReviewSubmission }
  | { success: false; error: string }

export function getReviewInvitationEligibility({
  status,
  endsAt,
  hasExistingReview,
  now = new Date(),
}: ReviewInvitationEligibilityInput): 'valid' | 'already_submitted' | 'unavailable' {
  if (hasExistingReview) return 'already_submitted'
  if (status !== 'confirmed') return 'unavailable'
  if (new Date(endsAt).getTime() > now.getTime()) return 'unavailable'

  return 'valid'
}

export function parsePublicReviewSubmission(values: {
  rating: string
  comment: string
}): PublicReviewSubmissionResult {
  const rating = Number.parseInt(values.rating, 10)
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { success: false, error: 'Choisissez une note entre 1 et 5 étoiles.' }
  }

  const comment = values.comment.trim().replace(/\s+/g, ' ')
  if (comment.length < MIN_COMMENT_LENGTH) {
    return {
      success: false,
      error: `Votre avis doit contenir au moins ${MIN_COMMENT_LENGTH} caractères.`,
    }
  }
  if (comment.length > MAX_COMMENT_LENGTH) {
    return {
      success: false,
      error: `Votre avis ne doit pas dépasser ${MAX_COMMENT_LENGTH} caractères.`,
    }
  }

  return { success: true, data: { rating, comment } }
}
