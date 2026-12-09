import { describe, expect, it } from 'vitest';
import {
  countTimeBlockConflicts,
  formatTimeBlockPeriod,
  getTimeBlockRange,
  MAX_TIME_BLOCK_REASON_LENGTH,
  validateTimeBlockInput,
} from './time-block-utils';
import { getAvailableSlots } from '@/features/booking/utils';
import { parseSalonDateKey } from '@/features/booking/salon-time';
import type { TimeBlockInput, ScheduleRule } from '@/types/schedule';

const NOW = new Date('2026-12-09T08:00:00Z');
const BLOCK: TimeBlockInput = {
  start_date: '2026-12-12', end_date: '2026-12-16',
  start_time: '10:00', end_time: '15:00', reason: 'Absence',
};
const SINGLE_BLOCK = { ...BLOCK, end_date: BLOCK.start_date };
const OPENING_RULE: ScheduleRule = {
  id: 'opening-rule', day_of_week: 6, open_time: '09:00', close_time: '18:00', is_active: true,
};
const ONE_HOUR = 60;
const TWO_HOURS = 120;

describe('validateTimeBlockInput', () => {
  it('accepts a single date and an inclusive period', () => {
    expect(validateTimeBlockInput(SINGLE_BLOCK, NOW)).toBeNull();
    expect(validateTimeBlockInput(BLOCK, NOW)).toBeNull();
  });

  it.each([
    { start_date: '2026-02-30' }, { end_date: '' },
    { end_date: '2026-12-11' }, { start_date: '2026-12-08' },
    { start_time: '25:00' }, { end_time: '24:00' },
    { start_time: '15:00' }, { start_time: '16:00' },
    { start_time: '10:00:01' },
    { reason: 'x'.repeat(MAX_TIME_BLOCK_REASON_LENGTH + 1) },
  ])('rejects invalid date, time or reason: %j', (invalid) => {
    expect(validateTimeBlockInput({ ...BLOCK, ...invalid }, NOW)).not.toBeNull();
  });

  it('rejects malformed runtime input without throwing', () => {
    for (const input of [null, {}, { ...BLOCK, reason: 123 }]) {
      expect(validateTimeBlockInput(input as TimeBlockInput, NOW)).not.toBeNull();
    }
  });

  it('allows a partially elapsed block today but rejects one that has ended', () => {
    const today = { ...BLOCK, start_date: '2026-12-09', end_date: '2026-12-09' };
    expect(validateTimeBlockInput(today, new Date('2026-12-09T11:00:00Z'))).toBeNull();
    expect(validateTimeBlockInput(today, new Date('2026-12-09T14:00:00Z'))).not.toBeNull();
  });

  it('uses the Paris date around midnight rather than the UTC date', () => {
    expect(validateTimeBlockInput({ ...BLOCK, start_date: '2026-12-09' }, new Date('2026-12-09T23:30:00Z')))
      .not.toBeNull();
  });
});

describe('getTimeBlockRange and availability', () => {
  it.each(['2026-12-12', '2026-12-14', '2026-12-16'])('blocks every included date: %s', (date) => {
    expect(getTimeBlockRange(BLOCK, date)).toEqual({
      start: new Date(`${date}T09:00:00Z`), end: new Date(`${date}T14:00:00Z`),
    });
  });

  it.each(['2026-12-11', '2026-12-17'])('does not block outside the period: %s', (date) => {
    expect(getTimeBlockRange(BLOCK, date)).toBeNull();
  });

  it('reads PostgreSQL minute-precision times with trailing seconds', () => {
    expect(getTimeBlockRange({ ...BLOCK, start_time: '10:00:00', end_time: '15:00:00' }, BLOCK.start_date))
      .toEqual(getTimeBlockRange(BLOCK, BLOCK.start_date));
  });

  it('keeps daily local hours across a daylight saving transition', () => {
    const period = { ...BLOCK, start_date: '2027-03-27', end_date: '2027-03-29' };
    expect(getTimeBlockRange(period, '2027-03-27')?.start.toISOString()).toBe('2027-03-27T09:00:00.000Z');
    expect(getTimeBlockRange(period, '2027-03-28')?.start.toISOString()).toBe('2027-03-28T08:00:00.000Z');
  });

  it('excludes overlaps and allows appointments ending at 10h or starting at 15h', () => {
    const date = parseSalonDateKey(BLOCK.start_date)!;
    const range = getTimeBlockRange(SINGLE_BLOCK, BLOCK.start_date)!;
    const slots = getAvailableSlots(date, OPENING_RULE, [range], ONE_HOUR, [], NOW);
    expect(slots).toContain('09:00');
    expect(slots).not.toContain('09:15');
    expect(slots).not.toContain('10:00');
    expect(slots).not.toContain('14:45');
    expect(slots).toContain('15:00');
    expect(getAvailableSlots(date, OPENING_RULE, [range], TWO_HOURS, [], NOW)).not.toContain('09:00');
  });

  it('combines multiple closures with bookings, and preserves full days off', () => {
    const date = parseSalonDateKey(BLOCK.start_date)!;
    const ranges = [
      getTimeBlockRange(SINGLE_BLOCK, BLOCK.start_date)!,
      getTimeBlockRange({ ...SINGLE_BLOCK, start_time: '16:00', end_time: '17:00' }, BLOCK.start_date)!,
      { start: new Date('2026-12-12T08:00:00Z'), end: new Date('2026-12-12T09:00:00Z') },
    ];
    expect(getAvailableSlots(date, OPENING_RULE, ranges, ONE_HOUR, [], NOW)).toEqual(['15:00', '17:00']);
    expect(getAvailableSlots(date, OPENING_RULE, ranges, ONE_HOUR, [{ id: 'day-off', date: BLOCK.start_date }], NOW))
      .toEqual([]);
  });
});

describe('countTimeBlockConflicts', () => {
  const booking = (date: string, start: string, end: string, status = 'confirmed') => ({
    starts_at: `${date}T${start}:00+01:00`, ends_at: `${date}T${end}:00+01:00`, status,
  });

  it('counts pending and confirmed overlaps without counting boundaries or cancelled bookings', () => {
    const bookings = [
      booking('2026-12-12', '09:30', '10:30'),
      booking('2026-12-16', '14:30', '15:30', 'pending'),
      booking('2026-12-14', '10:00', '11:00', 'cancelled'),
      booking('2026-12-12', '09:00', '10:00'),
      booking('2026-12-12', '15:00', '16:00'),
      booking('2026-12-11', '10:00', '11:00'),
      booking('2026-12-17', '10:00', '11:00'),
    ];
    expect(countTimeBlockConflicts(BLOCK, bookings)).toBe(2);
  });

  it('counts overnight and multi-day appointments only once', () => {
    expect(countTimeBlockConflicts(BLOCK, [{
      starts_at: '2026-12-11T23:00:00+01:00', ends_at: '2026-12-13T11:00:00+01:00', status: 'confirmed',
    }])).toBe(1);
  });
});

describe('formatTimeBlockPeriod', () => {
  it('distinguishes a single day from a period and indicates inclusive dates', () => {
    expect(formatTimeBlockPeriod(SINGLE_BLOCK)).toBe('Samedi 12 décembre 2026');
    expect(formatTimeBlockPeriod(BLOCK)).toBe('Du Samedi 12 décembre 2026 au Mercredi 16 décembre 2026 inclus');
  });
});
