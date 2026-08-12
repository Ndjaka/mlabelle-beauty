'use client'

import { useTransition } from 'react'
import { toast } from 'sonner'
import { requestReviewByAdmin } from '@/features/reviews/invitation-actions'

type RequestReviewButtonProps = {
  bookingId: string
  canRequestReview: boolean
}

export function RequestReviewButton({ bookingId, canRequestReview }: RequestReviewButtonProps) {
  const [isPending, startTransition] = useTransition()
  const isDisabled = isPending || !canRequestReview

  function handleClick() {
    if (!canRequestReview) return

    startTransition(async () => {
      const result = await requestReviewByAdmin(bookingId)

      if (!result.success) {
        toast.error(result.error ?? 'Impossible d’envoyer la demande d’avis.')
        return
      }

      toast.success('Le lien pour déposer un avis a été envoyé par e-mail.')
    })
  }

  return (
    <button
      type="button"
      className="w-full border border-secondary/50 bg-secondary/10 px-4 py-3 text-sm font-semibold uppercase text-foreground transition-colors hover:bg-secondary/20 disabled:cursor-wait disabled:opacity-60"
      disabled={isDisabled}
      onClick={handleClick}
    >
      {getButtonLabel(isPending, canRequestReview)}
    </button>
  )
}

function getButtonLabel(isPending: boolean, canRequestReview: boolean): string {
  if (isPending) return 'Envoi en cours…'
  if (!canRequestReview) return 'Avis disponible après le rendez-vous'

  return 'Demander un avis'
}
