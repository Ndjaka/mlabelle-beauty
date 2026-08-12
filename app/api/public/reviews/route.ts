import { NextResponse } from 'next/server'

import {
  parsePublicReviewPage,
  parsePublicReviewPageSize,
} from '@/features/reviews/public-pagination'
import { getPublishedReviewsPage } from '@/features/reviews/queries'

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams
  const page = parsePublicReviewPage(searchParams.get('page') ?? undefined)
  const pageSize = parsePublicReviewPageSize(searchParams.get('pageSize') ?? undefined)

  try {
    const reviews = await getPublishedReviewsPage({ page, pageSize })
    return NextResponse.json(reviews)
  } catch {
    return NextResponse.json(
      { error: 'Impossible de charger les avis.' },
      { status: 500 }
    )
  }
}
