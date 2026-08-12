'use server'

import { revalidatePath } from 'next/cache'
import { getCurrentAuthUser } from '@/features/auth/queries'
import { isAdminUser } from '@/features/auth/utils'
import { formatSalonDateLong } from '@/features/booking/salon-time'
import { sendReviewRequest } from '@/features/notifications/email'
import {
  createReviewFromInvitation,
  markReviewRequested,
} from '@/features/reviews/invitation-mutations'
import {
  bookingHasReview,
  getReviewRequestBookingById,
} from '@/features/reviews/invitation-queries'
import {
  getReviewInvitationEligibility,
  parsePublicReviewSubmission,
} from '@/features/reviews/invitation-utils'
import type { ActionResult } from '@/types/action'
import type { SubmitReviewActionState } from '@/types/review'

export async function requestReviewByAdmin(bookingId: string): Promise<ActionResult> {
  try {
    const user = await getCurrentAuthUser()
    if (!isAdminUser(user)) throw new Error('UNAUTHORIZED')

    const booking = await getReviewRequestBookingById(bookingId)
    if (!booking) return { success: false, error: 'Réservation introuvable.' }

    const eligibility = getReviewInvitationEligibility({
      status: booking.status,
      endsAt: booking.endsAt,
      hasExistingReview: await bookingHasReview(booking.bookingId),
    })
    if (eligibility === 'already_submitted') {
      return { success: false, error: 'Cette cliente a déjà laissé un avis pour ce rendez-vous.' }
    }
    if (eligibility === 'unavailable') {
      return {
        success: false,
        error: 'Le rendez-vous doit être confirmé et terminé avant de demander un avis.',
      }
    }
    if (!booking.clientEmail.trim()) {
      return {
        success: false,
        error: 'Cette réservation n’a pas d’e-mail client pour envoyer la demande d’avis.',
      }
    }

    await sendReviewRequest({
      bookingId: booking.bookingId,
      clientEmail: booking.clientEmail,
      clientName: booking.clientName,
      date: formatSalonDateLong(new Date(booking.startsAt)),
      reviewToken: booking.reviewToken,
      serviceName: booking.serviceName,
    })
    await markReviewRequested(booking.bookingId, new Date())
    revalidateAdminBookingPaths()
    return { success: true }
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return { success: false, error: 'Votre session admin a expiré. Reconnectez-vous.' }
    }
    if (error instanceof Error && error.message === 'Missing Supabase service role configuration') {
      return {
        success: false,
        error: 'La configuration serveur Supabase est incomplète.',
      }
    }
    if (error instanceof Error && error.message === 'REVIEW_SERVICE_NOT_FOUND') {
      return {
        success: false,
        error: 'La prestation liée à cette réservation est introuvable.',
      }
    }
    return { success: false, error: 'Impossible d’envoyer la demande d’avis.' }
  }
}

export async function submitReviewFromInvitationAction(
  _previousState: SubmitReviewActionState,
  formData: FormData
): Promise<SubmitReviewActionState> {
  const bookingId = getFormString(formData, 'bookingId')
  const reviewToken = getFormString(formData, 'reviewToken')
  const parsedSubmission = parsePublicReviewSubmission({
    rating: getFormString(formData, 'rating'),
    comment: getFormString(formData, 'comment'),
  })

  if (!bookingId || !reviewToken) {
    return { success: false, error: 'Ce lien d’avis est invalide ou incomplet.' }
  }
  if (!parsedSubmission.success) return parsedSubmission

  try {
    await createReviewFromInvitation({
      bookingId,
      reviewToken,
      submission: parsedSubmission.data,
    })
    revalidatePath('/reviews')
    return { success: true }
  } catch (error) {
    return { success: false, error: getSubmissionError(error) }
  }
}

function getSubmissionError(error: unknown): string {
  if (error instanceof Error && error.message === 'REVIEW_ALREADY_SUBMITTED') {
    return 'Un avis a déjà été envoyé pour ce rendez-vous.'
  }
  if (error instanceof Error && error.message === 'REVIEW_NOT_AVAILABLE') {
    return 'L’avis sera disponible après le rendez-vous confirmé.'
  }
  if (error instanceof Error && error.message === 'REVIEW_LINK_INVALID') {
    return 'Ce lien d’avis est invalide ou expiré.'
  }
  return 'Impossible d’envoyer votre avis pour le moment.'
}

function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

function revalidateAdminBookingPaths() {
  revalidatePath('/dashboard')
  revalidatePath('/agenda')
  revalidatePath('/reservations')
}
