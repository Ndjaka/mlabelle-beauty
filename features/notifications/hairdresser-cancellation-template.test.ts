import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildHairdresserCancellationEmailHtml } from './hairdresser-cancellation-template';

const cancellation = {
  clientName: 'Sarah <K.>',
  clientEmail: 'sarah@example.com',
  clientPhone: '0601020304',
  serviceName: 'Braids & soins',
  date: '10 décembre 2026',
  slot: '14:30',
};

afterEach(() => vi.unstubAllEnvs());

describe('hairdresser cancellation email', () => {
  it('renders the cancelled appointment, contact details and dashboard link', () => {
    vi.stubEnv('SITE_URL', 'https://mlabelle-beauty.fr');
    const html = buildHairdresserCancellationEmailHtml(cancellation);

    for (const detail of [cancellation.clientEmail, cancellation.clientPhone, cancellation.date, cancellation.slot]) {
      expect(html).toContain(detail);
    }
    expect(html).toContain('Réservation annulée par le client');
    expect(html).toContain('Le créneau est à nouveau disponible');
    expect(html).toContain('https://mlabelle-beauty.fr/dashboard');
    expect(html).not.toContain('/booking/cancel');
  });

  it('escapes client and service details', () => {
    const html = buildHairdresserCancellationEmailHtml(cancellation);
    expect(html).toContain('Sarah &lt;K.&gt;');
    expect(html).toContain('Braids &amp; soins');
    expect(html).not.toContain('Sarah <K.>');
  });

  it('handles a missing phone number', () => {
    expect(buildHairdresserCancellationEmailHtml({ ...cancellation, clientPhone: undefined }))
      .toContain('Non renseigné');
  });
});
