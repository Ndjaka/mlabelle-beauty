import { escapeHtml, getSiteUrl } from '@/features/notifications/utils'

export type ReviewRequestEmailData = {
  bookingId: string
  clientEmail: string
  clientName: string
  date: string
  reviewToken: string
  serviceName: string
}

export function buildReviewUrl(bookingId: string, reviewToken: string): string {
  const url = new URL('/avis/deposer', getSiteUrl())
  url.searchParams.set('booking_id', bookingId)
  url.searchParams.set('token', reviewToken)
  return url.toString()
}

export function buildReviewRequestEmailHtml(data: ReviewRequestEmailData): string {
  const clientName = escapeHtml(data.clientName)
  const serviceName = escapeHtml(data.serviceName)
  const date = escapeHtml(data.date)
  const reviewUrl = escapeHtml(buildReviewUrl(data.bookingId, data.reviewToken))

  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Votre avis compte — Mlabelle Beauty</title>
  </head>
  <body style="margin:0; padding:0; background:#F5F0E8; color:#1A1A1A;">
    <div style="display:none; max-height:0; overflow:hidden; opacity:0;">
      Partagez votre expérience chez Mlabelle Beauty.
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F5F0E8; margin:0; padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px; background:#FFF8F0; border:1px solid #E5DED3;">
            <tr>
              <td style="padding:40px 32px 20px; text-align:center;">
                <div style="font-family:Arial, sans-serif; font-size:12px; letter-spacing:0.18em; text-transform:uppercase; color:#B8974A; font-weight:700;">Mlabelle Beauty</div>
                <h1 style="margin:18px 0 0; font-family:Georgia, serif; font-size:30px; line-height:1.25; font-weight:400;">Votre avis compte</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:0 32px 28px;">
                <p style="margin:0; font-family:Arial, sans-serif; font-size:16px; line-height:1.7; color:#4F4A43;">
                  Bonjour ${clientName}, merci d’avoir choisi Mlabelle Beauty. Votre retour aide Darlène à améliorer chaque expérience.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:0 32px 30px;">
                <div style="border-top:1px solid #D8CDBD; border-bottom:1px solid #D8CDBD; padding:18px 0; font-family:Arial, sans-serif; line-height:1.7;">
                  <strong>${serviceName}</strong><br>
                  <span style="color:#7A776F;">${date}</span>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:0 32px 38px; text-align:center;">
                <a href="${reviewUrl}" style="display:inline-block; background:#1A1A1A; color:#FFF8F0; font-family:Arial, sans-serif; font-size:12px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; text-decoration:none; padding:16px 24px;">
                  Donner mon avis
                </a>
                <p style="margin:16px 0 0; font-family:Arial, sans-serif; font-size:13px; line-height:1.6; color:#7A776F;">Votre avis restera masqué jusqu’à sa validation par le salon.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:26px 32px; text-align:center; background:#1A1A1A; color:#FFF8F0; font-family:Georgia, serif; font-size:21px;">Mlabelle Beauty</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}
