import { describe, expect, it } from 'vitest'
import {
  getPortfolioBookingPath, getPortfolioImageExtension, isPortfolioImagePath, isPortfolioVersion,
  parsePortfolioPage, PORTFOLIO_DESCRIPTION_MAX_LENGTH, PORTFOLIO_IMAGE_MAX_BYTES,
  PORTFOLIO_TITLE_MAX_LENGTH, validatePortfolioImage, validatePortfolioInput,
} from './utils'
import type { PortfolioSaveInput, PortfolioService } from '@/types/portfolio'

const ITEM_ID = '00000000-0000-4000-8000-000000000001'
const FILE_ID = '00000000-0000-4000-8000-000000000002'
const SERVICE_ID = '00000000-0000-4000-8000-000000000003'
const IMAGE_PATH = `${ITEM_ID}/${FILE_ID}.webp`
const VERSION = '2026-12-10T00:00:00.123456+00:00'
const INPUT: PortfolioSaveInput = {
  id: ITEM_ID, title: 'Braids', description: null, service_id: null,
  image_path: IMAGE_PATH, is_published: false, expected_updated_at: null,
}
const SERVICE: PortfolioService = { id: SERVICE_ID, name: 'Braids', is_active: true, category: { name: 'Tresses' } }

describe('portfolio validation', () => {
  it('accepts a draft or an edit with a valid image and optional service', () => {
    expect(validatePortfolioInput(INPUT)).toBeNull()
    expect(validatePortfolioInput({ ...INPUT, expected_updated_at: VERSION, service_id: SERVICE_ID, is_published: true })).toBeNull()
  })

  it.each([
    { title: '' }, { title: '  ' }, { title: 'x'.repeat(PORTFOLIO_TITLE_MAX_LENGTH + 1) },
    { description: 'x'.repeat(PORTFOLIO_DESCRIPTION_MAX_LENGTH + 1) }, { service_id: 'invalid' },
    { id: 'invalid' }, { image_path: '' }, { image_path: `../${FILE_ID}.webp` },
    { image_path: `${SERVICE_ID}/${FILE_ID}.webp` }, { image_path: `${ITEM_ID}/${FILE_ID}.svg` },
    { expected_updated_at: 'yesterday' },
  ])('rejects invalid input %j', (invalid) => {
    expect(validatePortfolioInput({ ...INPUT, ...invalid })).not.toBeNull()
  })

  it.each([null, {}, { ...INPUT, description: 123 }, { ...INPUT, is_published: 'false' }, { ...INPUT, image_path: 123 }])('rejects malformed runtime payloads', (input) => {
    expect(validatePortfolioInput(input as PortfolioSaveInput)).not.toBeNull()
  })

  it('accepts maximum lengths after trimming the title', () => {
    expect(validatePortfolioInput({ ...INPUT, title: ` ${'x'.repeat(PORTFOLIO_TITLE_MAX_LENGTH)} `, description: 'x'.repeat(PORTFOLIO_DESCRIPTION_MAX_LENGTH) })).toBeNull()
  })

  it('restricts image paths to immutable files in this realization’s folder', () => {
    expect(isPortfolioImagePath(IMAGE_PATH, ITEM_ID)).toBe(true)
    expect(isPortfolioImagePath(`${IMAGE_PATH}?download=1`, ITEM_ID)).toBe(false)
    expect(isPortfolioImagePath(`https://example.com/${IMAGE_PATH}`, ITEM_ID)).toBe(false)
    expect(isPortfolioVersion(VERSION)).toBe(true)
    expect(isPortfolioVersion(undefined)).toBe(false)
  })
})

describe('portfolio image validation', () => {
  it.each(['image/jpeg', 'image/png', 'image/webp'])('accepts %s up to 5 MiB', (type) => {
    expect(validatePortfolioImage({ type, size: PORTFOLIO_IMAGE_MAX_BYTES })).toBeNull()
  })
  it.each([0, -1, NaN, Infinity, PORTFOLIO_IMAGE_MAX_BYTES + 1])('rejects invalid file size %s', (size) => {
    expect(validatePortfolioImage({ type: 'image/png', size })).not.toBeNull()
  })
  it.each(['image/svg+xml', 'image/gif', 'text/html', 'application/pdf', ''])('rejects unsupported type %s', (type) => {
    expect(validatePortfolioImage({ type, size: 1024 })).not.toBeNull()
  })
  it('assigns the correct extension instead of trusting the original filename', () => {
    expect(getPortfolioImageExtension('image/png')).toBe('png')
    expect(getPortfolioImageExtension('image/webp')).toBe('webp')
    expect(getPortfolioImageExtension('image/jpeg')).toBe('jpg')
  })
})

describe('portfolio booking links', () => {
  it('links only to an active categorized service', () => {
    expect(getPortfolioBookingPath({ service: SERVICE }, '2026-12-10')).toBe(`/booking/2026-12-10?service_id=${SERVICE_ID}`)
    for (const service of [null, { ...SERVICE, is_active: false }, { ...SERVICE, category: null }, { ...SERVICE, category: { name: 'Non classée' } }]) {
      expect(getPortfolioBookingPath({ service }, '2026-12-10')).toBeNull()
    }
  })
})

describe('portfolio pagination', () => {
  it.each([undefined, null, '', '0', '-1', '1.5', '12abc', 'Infinity', '100001', ['2']])('falls back to page one for %j', (value) => {
    expect(parsePortfolioPage(value)).toBe(1)
  })
  it('accepts a valid integer page', () => { expect(parsePortfolioPage('12')).toBe(12) })
})
