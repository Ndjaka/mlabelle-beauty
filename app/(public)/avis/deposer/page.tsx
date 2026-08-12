import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { ReviewInvitationStatus } from '@/components/ui/public-reviews/review-invitation-status'
import { ReviewSubmissionForm } from '@/components/ui/public-reviews/review-submission-form'
import { formatSalonDateLong } from '@/features/booking/salon-time'
import { getReviewInvitationState } from '@/features/reviews/invitation-queries'

export const metadata: Metadata = {
  title: 'Donner mon avis | Mlabelle Beauty',
  description: 'Partagez votre expérience Mlabelle Beauty.',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

export default async function SubmitReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ booking_id?: string; token?: string }>
}) {
  const { booking_id: bookingId = '', token = '' } = await searchParams
  const invitation = await getReviewInvitationState(bookingId, token)

  if (invitation.status === 'invalid') {
    return (
      <ReviewInvitationPageShell>
        <ReviewInvitationStatus
          title="Lien invalide"
          message="Ce lien d’avis est incomplet ou n’est plus valide. Vérifiez l’e-mail reçu ou contactez le salon."
        />
      </ReviewInvitationPageShell>
    )
  }

  if (invitation.status === 'unavailable') {
    return (
      <ReviewInvitationPageShell>
        <ReviewInvitationStatus title="Avis indisponible" message={invitation.message} />
      </ReviewInvitationPageShell>
    )
  }

  if (invitation.status === 'already_submitted') {
    return (
      <ReviewInvitationPageShell>
        <ReviewInvitationStatus
          title="Avis déjà envoyé"
          message="Merci, votre avis a bien été transmis à Darlène et attend sa validation."
        />
      </ReviewInvitationPageShell>
    )
  }

  return (
    <ReviewInvitationPageShell>
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <header className="self-center text-center lg:text-left">
          <p className="label-caps text-secondary">Votre expérience</p>
          <h1 className="mt-4 font-serif text-5xl leading-[1.05] text-foreground md:text-6xl">
            Votre avis compte.
          </h1>
          <p className="mt-5 text-lg leading-8 text-foreground/65">
            Bonjour {invitation.details.clientName}, partagez votre ressenti après votre rendez-vous.
          </p>
          <div className="mt-7 border-y border-outline-variant py-5 text-left">
            <p className="font-semibold text-foreground">{invitation.details.serviceName}</p>
            <p className="mt-1 text-sm text-foreground/60">
              {formatSalonDateLong(new Date(invitation.details.startsAt))}
            </p>
          </div>
        </header>
        <div className="border border-outline-variant bg-white p-6 shadow-sm md:p-8">
          <ReviewSubmissionForm details={invitation.details} reviewToken={token} />
        </div>
      </div>
    </ReviewInvitationPageShell>
  )
}

function ReviewInvitationPageShell({ children }: { children: ReactNode }) {
  return <main className="flex-1 bg-primary px-5 py-14 md:px-8 md:py-20">{children}</main>
}
