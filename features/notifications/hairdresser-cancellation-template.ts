import { escapeHtml, getSiteUrl, type BookingEmailData } from '@/features/notifications/utils';

export type HairdresserCancellationEmailData = Pick<
  BookingEmailData,
  'clientName' | 'clientEmail' | 'clientPhone' | 'serviceName' | 'date' | 'slot'
>;

export function buildHairdresserCancellationEmailHtml(data: HairdresserCancellationEmailData): string {
  const details = [
    ['Client', data.clientName],
    ['E-mail', data.clientEmail],
    ['Téléphone', data.clientPhone ?? 'Non renseigné'],
    ['Prestation', data.serviceName],
    ['Date', data.date],
    ['Heure', data.slot],
  ];
  const rows = details.map(([label, value]) =>
    `<tr><th align="left" style="padding:8px;">${escapeHtml(label)}</th><td style="padding:8px;">${escapeHtml(value)}</td></tr>`
  ).join('');
  const dashboardUrl = escapeHtml(`${getSiteUrl()}/dashboard`);

  return `<!doctype html>
<html lang="fr">
  <head><meta charset="utf-8"><title>Réservation annulée — Mlabelle Beauty</title></head>
  <body style="margin:0; padding:32px 16px; background:#F5F0E8; color:#1A1A1A; font-family:Arial, sans-serif;">
    <table role="presentation" align="center" style="width:100%; max-width:640px; background:#FFF8F0; padding:32px;">
      <tr><td>
        <p style="color:#B8974A; font-weight:700;">Mlabelle Beauty</p>
        <h1 style="font-family:Georgia, serif; font-weight:400;">Réservation annulée par le client</h1>
        <p>Le client a annulé son rendez-vous. Le créneau est à nouveau disponible.</p>
        <table role="presentation" style="width:100%; border-top:1px solid #D8CDBD; border-bottom:1px solid #D8CDBD;">${rows}</table>
        <p><a href="${dashboardUrl}" style="color:#1A1A1A;">Ouvrir le dashboard</a></p>
      </td></tr>
    </table>
  </body>
</html>`;
}
