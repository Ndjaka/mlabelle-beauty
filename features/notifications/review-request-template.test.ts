import { afterEach, describe, expect, it } from 'vitest'
import {
  buildReviewRequestEmailHtml,
  buildReviewUrl,
} from '@/features/notifications/review-request-template'

const originalSiteUrl = process.env.SITE_URL

describe('review request email template', () => {
  afterEach(() => {
    if (originalSiteUrl) process.env.SITE_URL = originalSiteUrl
    else delete process.env.SITE_URL
  })

  it('builds the official review link with booking and review token', () => {
    process.env.SITE_URL = 'https://mlabelle-beauty.fr/'

    expect(buildReviewUrl('booking-id', 'review-token')).toBe(
      'https://mlabelle-beauty.fr/avis/deposer?booking_id=booking-id&token=review-token'
    )
  })

  it('escapes client data and renders the call to action', () => {
    process.env.SITE_URL = 'https://mlabelle-beauty.fr'

    const html = buildReviewRequestEmailHtml({
      bookingId: 'booking-id',
      clientEmail: 'cliente@example.com',
      clientName: 'Sarah <K.>',
      date: '10 août 2026',
      reviewToken: 'review-token',
      serviceName: 'Braids & soins',
    })

    expect(html).toContain('Sarah &lt;K.&gt;')
    expect(html).toContain('Braids &amp; soins')
    expect(html).toContain('Donner mon avis')
    expect(html).toContain(
      'https://mlabelle-beauty.fr/avis/deposer?booking_id=booking-id&amp;token=review-token'
    )
  })
})
