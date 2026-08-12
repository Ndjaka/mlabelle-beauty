export type ReviewPublicationFilter = 'all' | 'published' | 'hidden'

export type ReviewServiceSummary = {
  id: string
  name: string
}

export type Review = {
  id: string
  client_name: string
  client_email: string | null
  rating: number
  comment: string
  service_id: string | null
  booking_id: string | null
  is_published: boolean
  created_at: string
  updated_at: string
  service: ReviewServiceSummary | null
}

export type PublicReview = {
  id: string
  client_name: string
  rating: number
  comment: string
  service_id: string | null
  created_at: string
  service: ReviewServiceSummary | null
}

export type PaginatedReviews = {
  data: Review[]
  total: number
}

export type PaginatedPublicReviews = {
  data: PublicReview[]
  total: number
}

export type CreateReviewInput = {
  client_name: string
  client_email?: string | null
  rating: number
  comment: string
  service_id?: string | null
  is_published?: boolean
}

export type ReviewInvitationDetails = {
  bookingId: string
  clientName: string
  serviceName: string
  startsAt: string
}

export type ReviewRequestBooking = ReviewInvitationDetails & {
  clientEmail: string
  endsAt: string
  reviewToken: string
  reviewRequestedAt: string | null
  serviceId: string
  status: import('@/types/booking').BookingStatus
}

export type ReviewInvitationState =
  | { status: 'valid'; details: ReviewInvitationDetails }
  | { status: 'already_submitted'; details: ReviewInvitationDetails }
  | { status: 'invalid' }
  | { status: 'unavailable'; message: string }

export type SubmitReviewActionState = {
  success: boolean
  error?: string
}
