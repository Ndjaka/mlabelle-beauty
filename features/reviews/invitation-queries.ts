import { getReviewInvitationEligibility } from '@/features/reviews/invitation-utils'
import { createServerClient } from '@/lib/supabase/server'
import { createServiceRoleClient } from '@/lib/supabase/service-role'
import type { BookingStatus } from '@/types/booking'
import type {
  ReviewInvitationDetails,
  ReviewInvitationState,
  ReviewRequestBooking,
} from '@/types/review'

const REVIEW_INVITATION_BOOKING_SELECT = `
  id,
  client_name,
  client_email,
  starts_at,
  ends_at,
  status,
  service_id,
  review_token,
  review_requested_at,
  service:services(name)
`

export async function getReviewInvitationState(
  bookingId: string,
  reviewToken: string
): Promise<ReviewInvitationState> {
  if (!bookingId.trim() || !reviewToken.trim()) return { status: 'invalid' }

  const supabase = createServiceRoleClient()
  const { data, error } = await supabase
    .from('bookings')
    .select(REVIEW_INVITATION_BOOKING_SELECT)
    .eq('id', bookingId)
    .eq('review_token', reviewToken)
    .maybeSingle()

  if (error?.code === '22P02') return { status: 'invalid' }
  if (error) throw new Error(error.message)
  if (!data) return { status: 'invalid' }

  const hasExistingReview = await bookingHasReview(data.id)
  const eligibility = getReviewInvitationEligibility({
    status: data.status as BookingStatus,
    endsAt: data.ends_at,
    hasExistingReview,
  })
  const details = mapInvitationDetails(data)

  if (eligibility === 'already_submitted') {
    return { status: 'already_submitted', details }
  }
  if (eligibility === 'unavailable') {
    return {
      status: 'unavailable',
      message: 'Ce lien sera disponible après un rendez-vous confirmé et terminé.',
    }
  }

  return { status: 'valid', details }
}

export async function getReviewRequestBookingById(
  bookingId: string
): Promise<ReviewRequestBooking | null> {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('bookings')
    .select(REVIEW_INVITATION_BOOKING_SELECT)
    .eq('id', bookingId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) return null

  const service = Array.isArray(data.service) ? data.service[0] : data.service
  if (!service) throw new Error('REVIEW_SERVICE_NOT_FOUND')

  return {
    bookingId: data.id,
    clientName: data.client_name,
    clientEmail: data.client_email,
    serviceName: service.name,
    serviceId: data.service_id,
    startsAt: data.starts_at,
    endsAt: data.ends_at,
    status: data.status as BookingStatus,
    reviewToken: data.review_token,
    reviewRequestedAt: data.review_requested_at,
  }
}

export async function bookingHasReview(bookingId: string): Promise<boolean> {
  const supabase = createServiceRoleClient()
  const { data, error } = await supabase
    .from('reviews')
    .select('id')
    .eq('booking_id', bookingId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data !== null
}

function mapInvitationDetails(data: {
  id: string
  client_name: string
  starts_at: string
  service: { name: string } | { name: string }[] | null
}): ReviewInvitationDetails {
  const service = Array.isArray(data.service) ? data.service[0] : data.service

  return {
    bookingId: data.id,
    clientName: data.client_name,
    serviceName: service?.name ?? 'Prestation Mlabelle Beauty',
    startsAt: data.starts_at,
  }
}
