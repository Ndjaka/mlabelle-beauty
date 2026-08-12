import { describe, expect, it } from 'vitest'
import {
  getReviewInvitationEligibility,
  parsePublicReviewSubmission,
} from '@/features/reviews/invitation-utils'

const NOW = new Date('2026-08-10T12:00:00.000Z')

describe('review invitation eligibility', () => {
  it('accepts a confirmed appointment that has ended', () => {
    expect(
      getReviewInvitationEligibility({
        status: 'confirmed',
        endsAt: '2026-08-10T11:00:00.000Z',
        hasExistingReview: false,
        now: NOW,
      })
    ).toBe('valid')
  })

  it('rejects future, pending, or cancelled appointments', () => {
    expect(
      getReviewInvitationEligibility({
        status: 'confirmed',
        endsAt: '2026-08-10T13:00:00.000Z',
        hasExistingReview: false,
        now: NOW,
      })
    ).toBe('unavailable')
    expect(
      getReviewInvitationEligibility({
        status: 'pending',
        endsAt: '2026-08-10T11:00:00.000Z',
        hasExistingReview: false,
        now: NOW,
      })
    ).toBe('unavailable')
    expect(
      getReviewInvitationEligibility({
        status: 'cancelled',
        endsAt: '2026-08-10T11:00:00.000Z',
        hasExistingReview: false,
        now: NOW,
      })
    ).toBe('unavailable')
  })

  it('recognizes an appointment that already has a review', () => {
    expect(
      getReviewInvitationEligibility({
        status: 'confirmed',
        endsAt: '2026-08-10T11:00:00.000Z',
        hasExistingReview: true,
        now: NOW,
      })
    ).toBe('already_submitted')
  })
})

describe('public review submission', () => {
  it('normalizes a valid rating and comment', () => {
    expect(
      parsePublicReviewSubmission({ rating: '5', comment: '  Très belle   prestation. ' })
    ).toEqual({
      success: true,
      data: { rating: 5, comment: 'Très belle prestation.' },
    })
  })

  it('rejects invalid ratings and comments', () => {
    expect(parsePublicReviewSubmission({ rating: '0', comment: 'Très bien.' })).toEqual({
      success: false,
      error: 'Choisissez une note entre 1 et 5 étoiles.',
    })
    expect(parsePublicReviewSubmission({ rating: '5', comment: 'Bien' })).toEqual({
      success: false,
      error: 'Votre avis doit contenir au moins 5 caractères.',
    })
  })
})
