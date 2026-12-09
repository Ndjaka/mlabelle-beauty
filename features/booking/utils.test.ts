// Tests for booking utility functions
import { describe, it, expect } from 'vitest';
import {
  BOOKING_SLOT_UNAVAILABLE_ERROR,
  isDayOff,
  isOverlapping,
  parseTimeToDate,
  generateTimeSlots,
  getAvailableSlots,
  formatPrice,
  formatPriceRange,
  formatDuration,
  groupBookingsByDay,
  getWeekDays,
  formatMonthlyRevenue,
  groupSlotsByPeriod,
  buildBookingConfirmationPath,
  buildBookingFormPath,
  buildBookingUnavailableSlotPath,
  getClientCancellationState,
  getClientReminderSentColumn,
  getClientReminderWindow,
  isBookingSlotUnavailableError,
  hasRequiredBookingPhone,
  CANCELLATION_PAST_APPOINTMENT_MESSAGE,
} from './utils';
import {
  buildSalonDateTimeFromSlot,
  formatSalonTime,
  parseSalonDateKey,
} from '@/features/booking/salon-time';
import type { TimeRange } from '@/types/booking';
import type { BookingWithService } from '@/types/booking';
import type { DayOff, ScheduleRule } from '@/types/schedule';

// --- isDayOff ---

describe('isDayOff', () => {
  const daysOff: DayOff[] = [
    { id: '1', date: '2025-08-15', reason: 'Assomption' },
    { id: '2', date: '2025-12-25', reason: 'Noël' },
  ];

  it('retourne true si la date est dans daysOff', () => {
    const date = new Date('2025-08-15T10:00:00');
    expect(isDayOff(date, daysOff)).toBe(true);
  });

  it("retourne false si la date n'est pas dans daysOff", () => {
    const date = new Date('2025-08-16T10:00:00');
    expect(isDayOff(date, daysOff)).toBe(false);
  });

  it("ignore l'heure (même date à des heures différentes = day off)", () => {
    const morning = buildSalonDateTimeFromSlot('2025-08-15', '06:00');
    const evening = buildSalonDateTimeFromSlot('2025-08-15', '23:45');
    expect(morning).not.toBeNull();
    expect(evening).not.toBeNull();
    expect(isDayOff(morning as Date, daysOff)).toBe(true);
    expect(isDayOff(evening as Date, daysOff)).toBe(true);
  });
});

// --- isOverlapping ---

describe('isOverlapping', () => {
  it('retourne true si overlap complet', () => {
    const a: TimeRange = {
      start: new Date('2025-08-01T09:00:00'),
      end: new Date('2025-08-01T10:00:00'),
    };
    const b: TimeRange = {
      start: new Date('2025-08-01T09:00:00'),
      end: new Date('2025-08-01T10:00:00'),
    };
    expect(isOverlapping(a, b)).toBe(true);
  });

  it('retourne true si overlap partiel', () => {
    const a: TimeRange = {
      start: new Date('2025-08-01T09:00:00'),
      end: new Date('2025-08-01T10:00:00'),
    };
    const b: TimeRange = {
      start: new Date('2025-08-01T09:30:00'),
      end: new Date('2025-08-01T10:30:00'),
    };
    expect(isOverlapping(a, b)).toBe(true);
  });

  it('retourne false si back-to-back (a.end === b.start)', () => {
    const a: TimeRange = {
      start: new Date('2025-08-01T09:00:00'),
      end: new Date('2025-08-01T10:00:00'),
    };
    const b: TimeRange = {
      start: new Date('2025-08-01T10:00:00'),
      end: new Date('2025-08-01T11:00:00'),
    };
    expect(isOverlapping(a, b)).toBe(false);
  });

  it("retourne false si pas d'overlap", () => {
    const a: TimeRange = {
      start: new Date('2025-08-01T09:00:00'),
      end: new Date('2025-08-01T10:00:00'),
    };
    const b: TimeRange = {
      start: new Date('2025-08-01T11:00:00'),
      end: new Date('2025-08-01T12:00:00'),
    };
    expect(isOverlapping(a, b)).toBe(false);
  });
});

describe('hasRequiredBookingPhone', () => {
  it('accepte un numéro renseigné', () => {
    expect(hasRequiredBookingPhone('07 12 34 56 78')).toBe(true);
  });

  it('refuse un numéro vide ou composé uniquement d’espaces', () => {
    expect(hasRequiredBookingPhone('')).toBe(false);
    expect(hasRequiredBookingPhone('   ')).toBe(false);
    expect(hasRequiredBookingPhone(undefined)).toBe(false);
  });
});

// --- parseTimeToDate ---

describe('parseTimeToDate', () => {
  it('combine une date et un horaire HH:MM en un objet Date', () => {
    const date = new Date('2025-08-01T00:00:00');
    const result = parseTimeToDate(date, '09:30');
    expect(formatSalonTime(result)).toBe('09:30');
    expect(result.getSeconds()).toBe(0);
  });

  it('accepte les horaires PostgreSQL contenant des secondes', () => {
    const date = parseSalonDateKey('2025-08-01') as Date;
    expect(parseTimeToDate(date, '09:30:00')).toEqual(parseTimeToDate(date, '09:30'));
  });
});

// --- generateTimeSlots ---

describe('generateTimeSlots', () => {
  it('genere les creneaux de 15 minutes entre 09:00 et 10:00', () => {
    const slots = generateTimeSlots('09:00', '10:00', 15);
    expect(slots).toEqual(['09:00', '09:15', '09:30', '09:45']);
  });

  it("n'inclut pas closeTime dans les resultats", () => {
    const slots = generateTimeSlots('09:00', '09:30', 15);
    expect(slots).toEqual(['09:00', '09:15']);
    expect(slots).not.toContain('09:30');
  });
});

// --- getAvailableSlots ---

describe('getAvailableSlots', () => {
  const date = parseSalonDateKey('2025-08-04') as Date; // Monday
  const referenceNow = buildSalonDateTimeFromSlot('2025-08-03', '12:00') as Date;
  const scheduleRule: ScheduleRule = {
    id: '1',
    day_of_week: 1,
    open_time: '09:00',
    close_time: '10:00',
    is_active: true,
  };

  it('retourne [] si jour off', () => {
    const daysOff: DayOff[] = [{ id: '1', date: '2025-08-04' }];
    const slots = getAvailableSlots(date, scheduleRule, [], 30, daysOff, [], referenceNow);
    expect(slots).toEqual([]);
  });

  it('retourne [] si scheduleRule est null', () => {
    const slots = getAvailableSlots(date, null, [], 30, [], [], referenceNow);
    expect(slots).toEqual([]);
  });

  it('retourne [] si scheduleRule inactive', () => {
    const inactiveRule = { ...scheduleRule, is_active: false };
    const slots = getAvailableSlots(date, inactiveRule, [], 30, [], [], referenceNow);
    expect(slots).toEqual([]);
  });

  it('exclut les creneaux dont ends_at depasse close_time', () => {
    // Service de 30min, fermeture a 10:00
    // 09:00 → 09:30 OK, 09:15 → 09:45 OK, 09:30 → 10:00 OK (<=), 09:45 → 10:15 exclu
    const slots = getAvailableSlots(date, scheduleRule, [], 30, [], [], referenceNow);
    expect(slots).toContain('09:00');
    expect(slots).toContain('09:15');
    expect(slots).toContain('09:30');
    expect(slots).not.toContain('09:45');
  });

  it('respecte aussi la fermeture avec les horaires PostgreSQL', () => {
    const databaseRule = { ...scheduleRule, open_time: '09:00:00', close_time: '10:00:00' };
    const slots = getAvailableSlots(date, databaseRule, [], 30, [], [], referenceNow);
    expect(slots).toEqual(['09:00', '09:15', '09:30']);
  });

  it('exclut les creneaux qui chevauchent une reservation existante', () => {
    const existingBookings: TimeRange[] = [
      {
        start: buildSalonDateTimeFromSlot('2025-08-04', '09:00') as Date,
        end: buildSalonDateTimeFromSlot('2025-08-04', '09:30') as Date,
      },
    ];
    // Service de 15min: 09:00 et 09:15 overlappent la reservation 09:00-09:30
    const slots = getAvailableSlots(date, scheduleRule, existingBookings, 15, [], [], referenceNow);
    expect(slots).not.toContain('09:00');
    expect(slots).not.toContain('09:15');
    expect(slots).toContain('09:30');
  });

  it('autorise les creneaux back-to-back avec une reservation existante', () => {
    const existingBookings: TimeRange[] = [
      {
        start: buildSalonDateTimeFromSlot('2025-08-04', '09:00') as Date,
        end: buildSalonDateTimeFromSlot('2025-08-04', '09:30') as Date,
      },
    ];
    // Service de 30min, creneau 09:30 → finit a 10:00, pas d overlap avec 09:00-09:30
    const slots = getAvailableSlots(date, scheduleRule, existingBookings, 30, [], [], referenceNow);
    expect(slots).toContain('09:30');
  });

  it('retourne les creneaux valides correctement', () => {
    // Service de 15min, pas de reservations, ouvert 09:00-10:00
    const slots = getAvailableSlots(date, scheduleRule, [], 15, [], [], referenceNow);
    expect(slots).toEqual(['09:00', '09:15', '09:30', '09:45']);
  });

  it('exclut toute la plage prise par une reservation plus longue', () => {
    const existingBookings: TimeRange[] = [
      {
        start: buildSalonDateTimeFromSlot('2025-08-04', '09:00') as Date,
        end: buildSalonDateTimeFromSlot('2025-08-04', '09:45') as Date,
      },
    ];

    const slots = getAvailableSlots(date, scheduleRule, existingBookings, 15, [], [], referenceNow);

    expect(slots).not.toContain('09:00');
    expect(slots).not.toContain('09:15');
    expect(slots).not.toContain('09:30');
    expect(slots).toContain('09:45');
  });

  it('exclut les creneaux deja passes pour la date du jour', () => {
    const today = parseSalonDateKey('2025-08-04') as Date;
    const now = buildSalonDateTimeFromSlot('2025-08-04', '09:30') as Date;

    const slots = getAvailableSlots(today, scheduleRule, [], 15, [], [], now);

    expect(slots).not.toContain('09:00');
    expect(slots).not.toContain('09:15');
    expect(slots).not.toContain('09:30');
    expect(slots).toContain('09:45');
  });

  it('conserve les creneaux d une date future', () => {
    const futureDate = parseSalonDateKey('2025-08-04') as Date;
    const now = buildSalonDateTimeFromSlot('2025-08-03', '21:00') as Date;

    const slots = getAvailableSlots(futureDate, scheduleRule, [], 15, [], [], now);

    expect(slots).toEqual(['09:00', '09:15', '09:30', '09:45']);
  });
});

// --- formatPrice ---

describe('formatPrice', () => {
  it('4500 -> "45,00 €"', () => {
    expect(formatPrice(4500)).toBe('45,00 €');
  });

  it('2500 -> "25,00 €"', () => {
    expect(formatPrice(2500)).toBe('25,00 €');
  });

  it('0 -> "0,00 €"', () => {
    expect(formatPrice(0)).toBe('0,00 €');
  });

  it('formats price ranges only when a higher maximum price exists', () => {
    expect(formatPriceRange(6000, 8000)).toBe('de 60,00 € à 80,00 €');
    expect(formatPriceRange(6000, null)).toBe('60,00 €');
    expect(formatPriceRange(6000, 6000)).toBe('60,00 €');
  });
});

// --- formatDuration ---

describe('formatDuration', () => {
  it('30 -> "30min"', () => {
    expect(formatDuration(30)).toBe('30min');
  });

  it('60 -> "1h"', () => {
    expect(formatDuration(60)).toBe('1h');
  });

  it('90 -> "1h30"', () => {
    expect(formatDuration(90)).toBe('1h30');
  });
});

// --- groupBookingsByDay ---

describe('groupBookingsByDay', () => {
  const makeBooking = (id: string, startsAt: string): BookingWithService => ({
    id,
    client_name: 'Test',
    client_email: 'test@test.fr',
    starts_at: startsAt,
    ends_at: startsAt,
    status: 'confirmed',
    cancel_token: 'token',
    service: { name: 'Coupe', duration_minutes: 30, price_cents: 3000 },
  });

  it('groupe les réservations par date ISO', () => {
    const bookings = [
      makeBooking('1', '2025-08-04T09:00:00'),
      makeBooking('2', '2025-08-04T10:00:00'),
      makeBooking('3', '2025-08-05T09:00:00'),
    ];
    const grouped = groupBookingsByDay(bookings);
    expect(Object.keys(grouped)).toEqual(['2025-08-04', '2025-08-05']);
    expect(grouped['2025-08-04']).toHaveLength(2);
    expect(grouped['2025-08-05']).toHaveLength(1);
  });

  it('retourne un objet vide si aucune réservation', () => {
    const grouped = groupBookingsByDay([]);
    expect(grouped).toEqual({});
  });
});

// --- getWeekDays ---

describe('getWeekDays', () => {
  it('retourne 7 jours commençant par lundi', () => {
    // 2025-08-06 is a Wednesday
    const days = getWeekDays(new Date('2025-08-06T12:00:00'));
    expect(days).toHaveLength(7);
    // Monday = Aug 4
    expect(days[0].getDate()).toBe(4);
    expect(days[0].getDay()).toBe(1); // Monday
    // Sunday = Aug 10
    expect(days[6].getDate()).toBe(10);
    expect(days[6].getDay()).toBe(0); // Sunday
  });

  it('gère le dimanche correctement (recule à lundi)', () => {
    // 2025-08-10 is a Sunday
    const days = getWeekDays(new Date('2025-08-10T12:00:00'));
    expect(days[0].getDate()).toBe(4); // Monday Aug 4
    expect(days[6].getDate()).toBe(10); // Sunday Aug 10
  });

  it('gère le lundi correctement', () => {
    // 2025-08-04 is a Monday
    const days = getWeekDays(new Date('2025-08-04T12:00:00'));
    expect(days[0].getDate()).toBe(4);
    expect(days[0].getDay()).toBe(1); // Monday
  });
});

// --- formatMonthlyRevenue ---

describe('formatMonthlyRevenue', () => {
  it('150000 -> "1 500,00 €"', () => {
    expect(formatMonthlyRevenue(150000)).toBe('1 500,00 €');
  });

  it('0 -> "0,00 €"', () => {
    expect(formatMonthlyRevenue(0)).toBe('0,00 €');
  });

  it('4500 -> "45,00 €"', () => {
    expect(formatMonthlyRevenue(4500)).toBe('45,00 €');
  });

  it('1000000 -> "10 000,00 €"', () => {
    expect(formatMonthlyRevenue(1000000)).toBe('10 000,00 €');
  });

  it('99 -> "0,99 €"', () => {
    expect(formatMonthlyRevenue(99)).toBe('0,99 €');
  });
});

// --- groupSlotsByPeriod ---

describe('groupSlotsByPeriod', () => {
  it('sépare correctement matin et après-midi', () => {
    const slots = ['09:00', '10:30', '12:45', '13:00', '14:15', '17:30'];
    const result = groupSlotsByPeriod(slots);
    expect(result.morning).toEqual(['09:00', '10:30', '12:45']);
    expect(result.afternoon).toEqual(['13:00', '14:15', '17:30']);
  });

  it('gère les tableaux vides', () => {
    const result = groupSlotsByPeriod([]);
    expect(result.morning).toEqual([]);
    expect(result.afternoon).toEqual([]);
  });

  it('gère uniquement le matin', () => {
    const slots = ['09:00', '10:00'];
    const result = groupSlotsByPeriod(slots);
    expect(result.morning).toEqual(['09:00', '10:00']);
    expect(result.afternoon).toEqual([]);
  });
});

// --- buildBookingConfirmationPath ---

describe('buildBookingConfirmationPath', () => {
  it('inclut le booking id et le token d annulation', () => {
    const bookingId = 'booking-123';
    const cancelToken = 'cancel-token-456';

    const result = buildBookingConfirmationPath(bookingId, cancelToken);

    expect(result).toBe('/booking/confirmation?booking_id=booking-123&token=cancel-token-456');
  });

  it('encode les paramètres d URL', () => {
    const bookingId = 'booking 123';
    const cancelToken = 'token/456';

    const result = buildBookingConfirmationPath(bookingId, cancelToken);

    expect(result).toBe('/booking/confirmation?booking_id=booking+123&token=token%2F456');
  });
});

// --- buildBookingFormPath ---

describe('buildBookingFormPath', () => {
  it('construit le lien vers le formulaire de coordonnées', () => {
    const date = new Date('2026-07-11T00:00:00');

    const result = buildBookingFormPath(date, 'service-123', '09:00');

    expect(result).toBe('/booking/2026-07-11/confirm?service_id=service-123&slot=09%3A00');
  });

  it('encode le service et le créneau', () => {
    const date = new Date('2026-07-11T00:00:00');

    const result = buildBookingFormPath(date, 'service 123', '09:15');

    expect(result).toBe('/booking/2026-07-11/confirm?service_id=service+123&slot=09%3A15');
  });
});

// --- unavailable booking slots ---

describe('unavailable booking slot helpers', () => {
  it('construit le lien de retour vers les créneaux avec le créneau indisponible', () => {
    const result = buildBookingUnavailableSlotPath('2026-07-11', 'service-123', '09:00');

    expect(result).toBe('/booking/2026-07-11?service_id=service-123&unavailable_slot=09%3A00');
  });

  it('identifie l erreur de créneau indisponible', () => {
    expect(isBookingSlotUnavailableError(BOOKING_SLOT_UNAVAILABLE_ERROR)).toBe(true);
    expect(isBookingSlotUnavailableError('Autre erreur')).toBe(false);
  });
});

// --- getClientCancellationState ---

describe('getClientCancellationState', () => {
  const now = new Date('2026-08-13T08:00:00');

  it('autorise l annulation pour un rendez-vous futur non annulé', () => {
    const result = getClientCancellationState(
      { status: 'pending', starts_at: '2026-08-13T09:00:00' },
      now
    );

    expect(result).toEqual({ status: 'available' });
  });

  it('reconnaît un rendez-vous déjà annulé', () => {
    const result = getClientCancellationState(
      { status: 'cancelled', starts_at: '2026-08-13T09:00:00' },
      now
    );

    expect(result).toEqual({ status: 'cancelled' });
  });

  it('bloque l annulation d un rendez-vous passé', () => {
    const result = getClientCancellationState(
      { status: 'confirmed', starts_at: '2026-08-13T07:00:00' },
      now
    );

    expect(result).toEqual({
      status: 'unavailable',
      message: CANCELLATION_PAST_APPOINTMENT_MESSAGE,
    });
  });
});

// --- client reminders ---

describe('getClientReminderWindow', () => {
  const NOW_BETWEEN_CRON_TICKS = new Date('2026-08-13T07:07:30');

  it('cible la fenêtre J-1 en se calant sur le dernier passage de cron', () => {
    const result = getClientReminderWindow('day_before', NOW_BETWEEN_CRON_TICKS);

    expect(result).toEqual({
      start: new Date('2026-08-14T07:00:00'),
      end: new Date('2026-08-14T07:15:00'),
    });
  });

  it('cible la fenêtre 2h avant en se calant sur le dernier passage de cron', () => {
    const result = getClientReminderWindow('two_hours_before', NOW_BETWEEN_CRON_TICKS);

    expect(result).toEqual({
      start: new Date('2026-08-13T09:00:00'),
      end: new Date('2026-08-13T09:15:00'),
    });
  });
});

describe('getClientReminderSentColumn', () => {
  it('retourne la colonne anti-doublon du rappel J-1', () => {
    expect(getClientReminderSentColumn('day_before')).toBe(
      'client_day_before_reminder_sent_at'
    );
  });

  it('retourne la colonne anti-doublon du rappel 2h avant', () => {
    expect(getClientReminderSentColumn('two_hours_before')).toBe(
      'client_two_hours_reminder_sent_at'
    );
  });
});
