'use server'

import { revalidatePath } from 'next/cache'
import { getCurrentAuthUser } from '@/features/auth/queries'
import { isAdminUser } from '@/features/auth/utils'
import {
  createReview,
  deleteReview,
  setReviewPublished,
  updateReview,
} from '@/features/reviews/mutations'
import { getPaginatedReviews } from '@/features/reviews/queries'
import { buildReviewInputFromFormValues } from '@/features/reviews/utils'
import type { ActionResult } from '@/types/action'
import type {
  PaginatedReviews,
  Review,
  ReviewPublicationFilter,
} from '@/types/review'

type ReviewActionResult = ActionResult & {
  review?: Review
}

type ReviewFormValues = {
  clientName: string
  clientEmail: string
  rating: string
  comment: string
  serviceId: string
  isPublished: boolean
}

export async function createReviewAction(
  values: ReviewFormValues
): Promise<ReviewActionResult> {
  const parsedInput = buildReviewInputFromFormValues(values)
  if (!parsedInput.success) return parsedInput

  return saveReview(() => createReview(parsedInput.data), 'créer')
}

export async function updateReviewAction(
  id: string,
  values: ReviewFormValues
): Promise<ReviewActionResult> {
  const parsedInput = buildReviewInputFromFormValues(values)
  if (!parsedInput.success) return parsedInput

  return saveReview(() => updateReview(id, parsedInput.data), 'modifier')
}

export async function setReviewPublishedAction(
  id: string,
  isPublished: boolean
): Promise<ActionResult> {
  try {
    await assertAdminUser()
    await setReviewPublished(id, isPublished)
    revalidateReviewPaths()
    return { success: true }
  } catch (error) {
    return { success: false, error: getReviewActionError(error, 'modifier') }
  }
}

export async function deleteReviewAction(id: string): Promise<ActionResult> {
  try {
    await assertAdminUser()
    await deleteReview(id)
    revalidateReviewPaths()
    return { success: true }
  } catch (error) {
    return { success: false, error: getReviewActionError(error, 'supprimer') }
  }
}

export async function loadReviewsPage(input: {
  page: number
  pageSize: number
  status: ReviewPublicationFilter
}): Promise<PaginatedReviews> {
  await assertAdminUser()
  return getPaginatedReviews(input)
}

async function saveReview(
  mutation: () => Promise<Review>,
  operation: string
): Promise<ReviewActionResult> {
  try {
    await assertAdminUser()
    const review = await mutation()
    revalidateReviewPaths()
    return { success: true, review }
  } catch (error) {
    return { success: false, error: getReviewActionError(error, operation) }
  }
}

async function assertAdminUser(): Promise<void> {
  const user = await getCurrentAuthUser()
  if (!isAdminUser(user)) throw new Error('UNAUTHORIZED')
}

function getReviewActionError(error: unknown, operation: string): string {
  if (error instanceof Error && error.message === 'UNAUTHORIZED') {
    return 'Votre session admin a expiré. Reconnectez-vous puis réessayez.'
  }

  if (error instanceof Error && error.message === 'REVIEW_SERVICE_NOT_FOUND') {
    return 'La prestation sélectionnée n’existe plus. Actualisez la page et réessayez.'
  }

  return `Impossible de ${operation} l’avis.`
}

function revalidateReviewPaths() {
  revalidatePath('/')
  revalidatePath('/reviews')
}
