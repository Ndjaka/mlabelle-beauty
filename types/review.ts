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

export type CreateReviewInput = {
  client_name: string
  client_email?: string | null
  rating: number
  comment: string
  service_id?: string | null
  is_published?: boolean
}
