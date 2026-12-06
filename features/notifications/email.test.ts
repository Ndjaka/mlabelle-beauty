import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sendHairdresserBookingCancellation } from './email';
import { resend } from '@/lib/resend/client';

vi.mock('@/lib/resend/client', () => ({ resend: { emails: { send: vi.fn() } } }));

const cancellation = {
  clientName: 'Sarah',
  clientEmail: 'sarah@example.com',
  serviceName: 'Braids',
  date: '10 décembre 2026',
  slot: '14:30',
};

beforeEach(() => {
  vi.mocked(resend.emails.send).mockResolvedValue({ data: { id: 'email-id' }, error: null, headers: null });
});
afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});

describe('sendHairdresserBookingCancellation', () => {
  it('sends to configured salon recipients rather than the client', async () => {
    vi.stubEnv('HAIRDRESSER_NOTIFICATION_EMAIL', ' salon@example.com, second@example.com, ');
    await sendHairdresserBookingCancellation(cancellation);
    expect(resend.emails.send).toHaveBeenCalledWith(expect.objectContaining({
      to: ['salon@example.com', 'second@example.com'],
      subject: 'Réservation annulée — Braids le 10 décembre 2026 à 14:30',
      html: expect.stringContaining('Sarah'),
    }));
  });

  it('skips sending when no salon recipient is configured', async () => {
    vi.stubEnv('HAIRDRESSER_NOTIFICATION_EMAIL', ' , ');
    await sendHairdresserBookingCancellation(cancellation);
    expect(resend.emails.send).not.toHaveBeenCalled();
  });

  it('reports provider errors so the action can log them', async () => {
    vi.stubEnv('HAIRDRESSER_NOTIFICATION_EMAIL', 'salon@example.com');
    vi.mocked(resend.emails.send).mockResolvedValue({
      data: null, error: { name: 'validation_error', message: 'Send failed', statusCode: 422 }, headers: null,
    });
    await expect(sendHairdresserBookingCancellation(cancellation)).rejects.toThrow('Send failed');
  });
});
