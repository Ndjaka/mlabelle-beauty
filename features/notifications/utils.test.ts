import { afterEach, describe, expect, it } from 'vitest';
import { BOOKING_DEPOSIT_LABEL } from '@/features/booking/deposit';
import {
  buildBookingEmailHtml,
  buildHairdresserBookingRequestEmailHtml,
  type BookingEmailData,
} from '@/features/notifications/utils';

const SITE_URL = 'https://mlabelle.example';
const CLIENT_NAME = 'Eugénie & Co';
const SERVICE_NAME = 'Brushing <signature>';
const REQUEST_INTRO = 'Votre demande de réservation est reçue.';
const REQUEST_BODY = `Nous avons bien reçu votre demande. Pour confirmer définitivement votre rendez-vous, un acompte de ${BOOKING_DEPOSIT_LABEL} est nécessaire. Le salon vous indiquera comment régler cet acompte.`;
const REQUEST_PAYMENT_NOTICE = `Acompte à régler pour confirmation : ${BOOKING_DEPOSIT_LABEL}.`;
const DEPOSIT_HIGHLIGHT_HTML = `<strong style="font-weight:700; color:#1A1A1A;">${BOOKING_DEPOSIT_LABEL}</strong>`;
const originalSiteUrl = process.env.SITE_URL;
const originalPublicSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const originalVercelUrl = process.env.VERCEL_URL;

const bookingEmailData: BookingEmailData = {
  clientName: CLIENT_NAME,
  clientEmail: 'eugenie@example.com',
  serviceName: SERVICE_NAME,
  date: 'Jeudi 13 août 2026',
  slot: '09:00',
  duration: '45min',
  price: '35,00 €',
  cancelToken: 'cancel-token',
};

describe('booking email HTML', () => {
  afterEach(() => {
    if (originalSiteUrl) {
      process.env.SITE_URL = originalSiteUrl;
    } else {
      delete process.env.SITE_URL;
    }

    if (originalPublicSiteUrl) {
      process.env.NEXT_PUBLIC_SITE_URL = originalPublicSiteUrl;
    } else {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    }

    if (originalVercelUrl) {
      process.env.VERCEL_URL = originalVercelUrl;
    } else {
      delete process.env.VERCEL_URL;
    }
  });

  it('renders the request email with a compact mobile-friendly title and highlighted deposit', () => {
    process.env.SITE_URL = SITE_URL;

    const html = buildBookingEmailHtml({
      data: bookingEmailData,
      intro: REQUEST_INTRO,
      body: REQUEST_BODY,
      paymentNotice: REQUEST_PAYMENT_NOTICE,
      isCancellation: false,
      options: {
        trustedBodyHtml: `Nous avons bien reçu votre demande. Pour confirmer définitivement votre rendez-vous, un acompte de ${DEPOSIT_HIGHLIGHT_HTML} est nécessaire. Le salon vous indiquera comment régler cet acompte.`,
        trustedPaymentNoticeHtml: `Acompte à régler pour confirmation : ${DEPOSIT_HIGHLIGHT_HTML}.`,
        titleFontSize: '28px',
        bodyTextAlign: 'left',
      },
    });

    expect(html).toContain('font-size:28px');
    expect(html).toContain('text-align:left');
    expect(html).toContain(DEPOSIT_HIGHLIGHT_HTML);
    expect(html).toContain('Acompte à régler pour confirmation');
  });

  it('uses the harmonized compact layout by default', () => {
    const html = buildBookingEmailHtml({
      data: bookingEmailData,
      intro: 'Votre réservation est confirmée.',
      body: 'Votre acompte a bien été validé.',
      paymentNotice: 'Acompte validé.',
      isCancellation: false,
    });

    expect(html).toContain('font-size:28px');
    expect(html).toContain('text-align:left');
  });

  it('escapes customer-provided content and keeps the cancellation link available', () => {
    process.env.SITE_URL = SITE_URL;

    const html = buildBookingEmailHtml({
      data: bookingEmailData,
      intro: REQUEST_INTRO,
      body: REQUEST_BODY,
      paymentNotice: REQUEST_PAYMENT_NOTICE,
      isCancellation: false,
    });

    expect(html).toContain('Eugénie &amp; Co');
    expect(html).toContain('Brushing &lt;signature&gt;');
    expect(html).toContain(`${SITE_URL}/booking/cancel?token=cancel-token`);
    expect(html).not.toContain(CLIENT_NAME);
    expect(html).not.toContain(SERVICE_NAME);
  });

  it('does not render a cancellation link inside cancellation confirmation emails', () => {
    const html = buildBookingEmailHtml({
      data: bookingEmailData,
      intro: 'Votre rendez-vous est annulé.',
      body: 'Votre rendez-vous a bien été annulé.',
      paymentNotice: 'Paiement sur place.',
      isCancellation: true,
    });

    expect(html).not.toContain('Annuler ma réservation');
    expect(html).not.toContain('/booking/cancel?token=');
  });

  it('renders the hairdresser notification with escaped client details and dashboard link', () => {
    process.env.SITE_URL = SITE_URL;

    const html = buildHairdresserBookingRequestEmailHtml({
      clientName: CLIENT_NAME,
      clientEmail: 'cliente+test@example.com',
      clientPhone: '<script>0600000000</script>',
      serviceName: SERVICE_NAME,
      date: 'Jeudi 13 août 2026',
      slot: '09:00',
      duration: '45min',
      price: '35,00 €',
      deposit: BOOKING_DEPOSIT_LABEL,
    });

    expect(html).toContain('Nouvelle demande à valider');
    expect(html).toContain('Eugénie &amp; Co');
    expect(html).toContain('&lt;script&gt;0600000000&lt;/script&gt;');
    expect(html).toContain('Brushing &lt;signature&gt;');
    expect(html).toContain(`${SITE_URL}/dashboard`);
    expect(html).not.toContain(CLIENT_NAME);
    expect(html).not.toContain(SERVICE_NAME);
  });

  it('prefers the server site URL over public and Vercel URLs for email links', () => {
    process.env.SITE_URL = 'https://mlabelle-beauty.fr/';
    process.env.NEXT_PUBLIC_SITE_URL = 'https://old-public.example';
    process.env.VERCEL_URL = 'mlabelle-beauty.vercel.app';

    const html = buildHairdresserBookingRequestEmailHtml({
      clientName: CLIENT_NAME,
      clientEmail: 'cliente+test@example.com',
      serviceName: SERVICE_NAME,
      date: 'Jeudi 13 août 2026',
      slot: '09:00',
      duration: '45min',
      price: '35,00 €',
      deposit: BOOKING_DEPOSIT_LABEL,
    });

    expect(html).toContain('https://mlabelle-beauty.fr/dashboard');
    expect(html).not.toContain('mlabelle-beauty.vercel.app/dashboard');
    expect(html).not.toContain('old-public.example/dashboard');
  });

  it('uses the official domain instead of Vercel when no site URL is configured', () => {
    delete process.env.SITE_URL;
    delete process.env.NEXT_PUBLIC_SITE_URL;
    process.env.VERCEL_URL = 'mlabelle-beauty.vercel.app';

    const html = buildBookingEmailHtml({
      data: bookingEmailData,
      intro: REQUEST_INTRO,
      body: REQUEST_BODY,
      paymentNotice: REQUEST_PAYMENT_NOTICE,
      isCancellation: false,
    });

    expect(html).toContain('https://mlabelle-beauty.fr/booking/cancel?token=cancel-token');
    expect(html).not.toContain('mlabelle-beauty.vercel.app/booking/cancel');
  });
});
