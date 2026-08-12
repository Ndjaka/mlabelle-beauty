import { createServerClient } from '@/lib/supabase/server'
import type {
  PaginatedReviews,
  PaginatedPublicReviews,
  PublicReview,
  Review,
  ReviewPublicationFilter,
} from '@/types/review'

const REVIEW_SELECT = `
  id,
  client_name,
  client_email,
  rating,
  comment,
  service_id,
  booking_id,
  is_published,
  created_at,
  updated_at,
  service:services(id, name)
`

const PUBLIC_REVIEW_SELECT = `
  id,
  client_name,
  rating,
  comment,
  service_id,
  created_at,
  service:services(id, name)
`

type ReviewsPageInput = {
  page?: number
  pageSize?: number
  status?: ReviewPublicationFilter
}

export async function getPaginatedReviews({
  page = 1,
  pageSize = 10,
  status = 'all',
}: ReviewsPageInput = {}): Promise<PaginatedReviews> {
  const supabase = await createServerClient()
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  let query = supabase
    .from('reviews')
    .select(REVIEW_SELECT, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (status === 'published') query = query.eq('is_published', true)
  if (status === 'hidden') query = query.eq('is_published', false)

  const { data, error, count } = await query
  if (error) throw new Error(error.message)

  return {
    data: data.map(mapReviewRow),
    total: count ?? 0,
  }
}

export async function getPublishedReviews(limit = 6): Promise<PublicReview[]> {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('reviews')
    .select(PUBLIC_REVIEW_SELECT)
    .eq('is_published', true)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw new Error(error.message)

  return data.map(mapPublicReviewRow)
}

export async function getPublishedReviewsPage({
  page = 1,
  pageSize = 9,
}: {
  page?: number
  pageSize?: number
} = {}): Promise<PaginatedPublicReviews> {
  const supabase = await createServerClient()
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  const { data, error, count } = await supabase
    .from('reviews')
    .select(PUBLIC_REVIEW_SELECT, { count: 'exact' })
    .eq('is_published', true)
    .order('created_at', { ascending: false })
    .range(from, to)

  if (error) throw new Error(error.message)

  return {
    data: data.map(mapPublicReviewRow),
    total: count ?? 0,
  }
}

function mapReviewRow(review: Review): Review {
  return review
}

function mapPublicReviewRow(review: PublicReview): PublicReview {
  return review
}
