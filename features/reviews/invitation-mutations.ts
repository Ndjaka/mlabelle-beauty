import { createServiceRoleClient } from '@/lib/supabase/service-role'
import type { PublicReviewSubmission } from '@/features/reviews/invitation-utils'

export async function createReviewFromInvitation(input: {
  bookingId: string
  reviewToken: string
  submission: PublicReviewSubmission
}): Promise<void> {
  const supabase = createServiceRoleClient()
  const { data: booking, error: bookingError } = await supabase
    .from('bookings')
    .select('id, client_name, client_email, service_id, ends_at, status')
    .eq('id', input.bookingId)
    .eq('review_token', input.reviewToken)
    .maybeSingle()

  if (bookingError) {
    if (bookingError.code === '22P02') throw new Error('REVIEW_LINK_INVALID')
    throw new Error(bookingError.message)
  }
  if (!booking) throw new Error('REVIEW_LINK_INVALID')
  if (booking.status !== 'confirmed' || new Date(booking.ends_at) > new Date()) {
    throw new Error('REVIEW_NOT_AVAILABLE')
  }

  const { error } = await supabase.from('reviews').insert({
    booking_id: booking.id,
    service_id: booking.service_id,
    client_name: booking.client_name,
    client_email: booking.client_email,
    rating: input.submission.rating,
    comment: input.submission.comment,
    is_published: false,
  })

  if (error?.code === '23505') throw new Error('REVIEW_ALREADY_SUBMITTED')
  if (error) throw new Error(error.message)
}

export async function markReviewRequested(bookingId: string, requestedAt: Date): Promise<void> {
  const supabase = createServiceRoleClient()
  const { error } = await supabase
    .from('bookings')
    .update({ review_requested_at: requestedAt.toISOString() })
    .eq('id', bookingId)

  if (error) throw new Error(error.message)
}
