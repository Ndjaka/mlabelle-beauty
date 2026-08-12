import { describe, expect, it } from 'vitest'

import {
  getNextPublicReviewPage,
  hasMorePublicReviews,
  parsePublicReviewPage,
  parsePublicReviewPageSize,
} from '@/features/reviews/public-pagination'

describe('public reviews pagination', () => {
  it('normalizes invalid pages to the first page', () => {
    expect(parsePublicReviewPage(undefined)).toBe(1)
    expect(parsePublicReviewPage('0')).toBe(1)
    expect(parsePublicReviewPage('abc')).toBe(1)
    expect(parsePublicReviewPage('3')).toBe(3)
  })

  it('limits page size for public review loading', () => {
    expect(parsePublicReviewPageSize(undefined)).toBe(6)
    expect(parsePublicReviewPageSize('0')).toBe(6)
    expect(parsePublicReviewPageSize('20')).toBe(12)
    expect(parsePublicReviewPageSize('9')).toBe(9)
  })

  it('knows when more public reviews can be loaded', () => {
    expect(hasMorePublicReviews(6, 12)).toBe(true)
    expect(hasMorePublicReviews(12, 12)).toBe(false)
  })

  it('increments the public review page', () => {
    expect(getNextPublicReviewPage(2)).toBe(3)
  })
})
