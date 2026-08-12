'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { ReviewStarField } from '@/components/ui/public-reviews/review-star-field'
import { submitReviewFromInvitationAction } from '@/features/reviews/invitation-actions'
import type { ReviewInvitationDetails, SubmitReviewActionState } from '@/types/review'

const INITIAL_STATE: SubmitReviewActionState = { success: false }

type ReviewSubmissionFormProps = {
  details: ReviewInvitationDetails
  reviewToken: string
}

export function ReviewSubmissionForm({ details, reviewToken }: ReviewSubmissionFormProps) {
  const [state, formAction, isPending] = useActionState(
    submitReviewFromInvitationAction,
    INITIAL_STATE
  )

  if (state.success) {
    return (
      <div className="border border-secondary/30 bg-secondary/10 p-6 text-center md:p-8">
        <span className="material-symbols-outlined text-4xl text-secondary" aria-hidden="true">
          check_circle
        </span>
        <h2 className="mt-3 font-serif text-3xl text-foreground">Merci pour votre avis</h2>
        <p className="mx-auto mt-3 max-w-md leading-7 text-foreground/70">
          Darlène le relira avant sa publication sur le site.
        </p>
        <Button className="mt-6" href="/">Retour à l’accueil</Button>
      </div>
    )
  }

  return (
    <form action={formAction} className="space-y-7">
      <input name="bookingId" type="hidden" value={details.bookingId} />
      <input name="reviewToken" type="hidden" value={reviewToken} />

      <ReviewStarField />

      <label className="block" htmlFor="review-comment">
        <span className="label-caps text-foreground">Votre expérience *</span>
        <textarea
          className="mt-3 min-h-40 w-full resize-y border border-outline-variant bg-background px-4 py-4 text-base leading-7 text-foreground outline-none transition-colors placeholder:text-foreground/40 focus:border-secondary"
          id="review-comment"
          maxLength={1000}
          minLength={5}
          name="comment"
          placeholder="Racontez-nous votre expérience, le résultat et ce que vous avez apprécié…"
          required
        />
      </label>

      {state.error && (
        <p className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {state.error}
        </p>
      )}

      <Button className="w-full" disabled={isPending} size="lg" type="submit">
        {isPending ? 'Envoi en cours…' : 'Envoyer mon avis'}
      </Button>
      <p className="text-center text-sm leading-6 text-foreground/55">
        Votre avis restera privé jusqu’à sa validation par Darlène.
      </p>
    </form>
  )
}
