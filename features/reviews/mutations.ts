import { createServerClient } from '@/lib/supabase/server'
import type { CreateReviewInput, Review } from '@/types/review'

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

export async function createReview(input: CreateReviewInput): Promise<Review> {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('reviews')
    .insert(input)
    .select(REVIEW_SELECT)
    .single()

  if (error?.code === '23503') throw new Error('REVIEW_SERVICE_NOT_FOUND')
  if (error) throw new Error(error.message)
  if (!data) throw new Error('REVIEW_CREATION_FAILED')

  return data
}

export async function updateReview(
  id: string,
  input: CreateReviewInput
): Promise<Review> {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('reviews')
    .update(input)
    .eq('id', id)
    .select(REVIEW_SELECT)
    .single()

  if (error?.code === '23503') throw new Error('REVIEW_SERVICE_NOT_FOUND')
  if (error) throw new Error(error.message)
  if (!data) throw new Error('REVIEW_UPDATE_FAILED')

  return data
}

export async function setReviewPublished(id: string, isPublished: boolean): Promise<void> {
  const supabase = await createServerClient()
  const { error } = await supabase
    .from('reviews')
    .update({ is_published: isPublished })
    .eq('id', id)

  if (error) throw new Error(error.message)
}

export async function deleteReview(id: string): Promise<void> {
  const supabase = await createServerClient()
  const { error } = await supabase.from('reviews').delete().eq('id', id)

  if (error) throw new Error(error.message)
}
