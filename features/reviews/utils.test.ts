import { describe, expect, it } from 'vitest'
import {
  buildReviewInputFromFormValues,
  getReviewStatusLabel,
  parseReviewPublicationFilter,
} from '@/features/reviews/utils'

const VALID_FORM_VALUES = {
  clientName: '  Sarah   M. ',
  clientEmail: 'sarah@example.com',
  rating: '5',
  comment: 'Très belle prestation, merci encore.',
  serviceId: 'service-1',
  isPublished: true,
}

describe('buildReviewInputFromFormValues', () => {
  it('normalizes a valid review input', () => {
    const result = buildReviewInputFromFormValues(VALID_FORM_VALUES)

    expect(result).toEqual({
      success: true,
      data: {
        client_name: 'Sarah M.',
        client_email: 'sarah@example.com',
        rating: 5,
        comment: 'Très belle prestation, merci encore.',
        service_id: 'service-1',
        is_published: true,
      },
    })
  })

  it('rejects an empty client name', () => {
    const result = buildReviewInputFromFormValues({
      ...VALID_FORM_VALUES,
      clientName: ' ',
    })

    expect(result).toEqual({
      success: false,
      error: 'Le nom de la cliente est requis.',
    })
  })

  it('rejects a rating outside the allowed range', () => {
    const result = buildReviewInputFromFormValues({
      ...VALID_FORM_VALUES,
      rating: '6',
    })

    expect(result).toEqual({
      success: false,
      error: 'La note doit être comprise entre 1 et 5.',
    })
  })

  it('stores optional fields as null when empty', () => {
    const result = buildReviewInputFromFormValues({
      ...VALID_FORM_VALUES,
      clientEmail: '',
      serviceId: '',
    })

    expect(result).toEqual({
      success: true,
      data: {
        client_name: 'Sarah M.',
        client_email: null,
        rating: 5,
        comment: 'Très belle prestation, merci encore.',
        service_id: null,
        is_published: true,
      },
    })
  })
})

describe('parseReviewPublicationFilter', () => {
  it('keeps valid publication filters', () => {
    expect(parseReviewPublicationFilter('published')).toBe('published')
    expect(parseReviewPublicationFilter('hidden')).toBe('hidden')
  })

  it('falls back to all for unknown values', () => {
    expect(parseReviewPublicationFilter('draft')).toBe('all')
    expect(parseReviewPublicationFilter(undefined)).toBe('all')
  })
})

describe('getReviewStatusLabel', () => {
  it('formats publication state', () => {
    expect(getReviewStatusLabel(true)).toBe('Publié')
    expect(getReviewStatusLabel(false)).toBe('Masqué')
  })
})
