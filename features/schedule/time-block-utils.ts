import type { TimeRange } from '@/types/booking';
import type { TimeBlockInput } from '@/types/schedule';
import {
  buildSalonDateTimeFromSlot,
  formatSalonDateKey,
  formatSalonDateLong,
  getSalonDayRange,
  parseSalonDateKey,
} from '@/features/booking/salon-time';

type TimeBlockPeriod = Omit<TimeBlockInput, 'reason'>;
type BookingPeriod = { starts_at: string; ends_at: string; status: string };

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
export const MAX_TIME_BLOCK_REASON_LENGTH = 300;

export function validateTimeBlockInput(input: TimeBlockInput, now = new Date()): string | null {
  if (!input || typeof input.start_date !== 'string' || typeof input.end_date !== 'string'
    || typeof input.start_time !== 'string' || typeof input.end_time !== 'string'
    || (input.reason !== undefined && typeof input.reason !== 'string')) {
    return 'Les informations du blocage sont invalides.';
  }
  if (!parseSalonDateKey(input.start_date) || !parseSalonDateKey(input.end_date)) {
    return 'Veuillez sélectionner des dates valides.';
  }
  if (input.start_date > input.end_date) {
    return 'La date de fin doit être égale ou postérieure à la date de début.';
  }
  if (input.start_date < formatSalonDateKey(now)) {
    return 'La date de début ne peut pas être passée.';
  }
  if (!TIME_PATTERN.test(input.start_time) || !TIME_PATTERN.test(input.end_time)) {
    return 'Veuillez sélectionner des heures valides.';
  }
  if (input.start_time >= input.end_time) {
    return 'L’heure de fin doit être postérieure à l’heure de début.';
  }
  const end = buildSalonDateTimeFromSlot(input.end_date, input.end_time);
  if (!end || end <= now) return 'Cette plage horaire est déjà passée.';
  if ((input.reason?.trim().length ?? 0) > MAX_TIME_BLOCK_REASON_LENGTH) {
    return `Le motif ne peut pas dépasser ${MAX_TIME_BLOCK_REASON_LENGTH} caractères.`;
  }
  return null;
}

export function getTimeBlockRange(block: TimeBlockPeriod, dateKey: string): TimeRange | null {
  if (dateKey < block.start_date || dateKey > block.end_date) return null;
  const start = buildSalonDateTimeFromSlot(dateKey, block.start_time.slice(0, 5));
  const end = buildSalonDateTimeFromSlot(dateKey, block.end_time.slice(0, 5));
  return start && end && start < end ? { start, end } : null;
}

export function countTimeBlockConflicts(block: TimeBlockPeriod, bookings: BookingPeriod[]): number {
  return bookings.filter((booking) => {
    if (booking.status !== 'pending' && booking.status !== 'confirmed') return false;
    const start = new Date(booking.starts_at);
    const end = new Date(booking.ends_at);
    let dateKey = formatSalonDateKey(start);
    const lastDateKey = formatSalonDateKey(end);
    // Include overnight appointments while counting each booking only once.
    while (dateKey <= lastDateKey && dateKey <= block.end_date) {
      const range = getTimeBlockRange(block, dateKey);
      if (range && start < range.end && range.start < end) return true;
      const day = parseSalonDateKey(dateKey);
      if (!day) return false;
      dateKey = formatSalonDateKey(getSalonDayRange(day).end);
    }
    return false;
  }).length;
}

export function formatTimeBlockPeriod(block: TimeBlockPeriod): string {
  const start = parseSalonDateKey(block.start_date);
  const end = parseSalonDateKey(block.end_date);
  if (!start || !end) return '';
  if (block.start_date === block.end_date) return formatSalonDateLong(start);
  return `Du ${formatSalonDateLong(start)} au ${formatSalonDateLong(end)} inclus`;
}
