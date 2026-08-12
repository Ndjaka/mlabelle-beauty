'use client'

import { useTransition } from 'react'
import { toast } from 'sonner'
import { requestReviewByAdmin } from '@/features/reviews/invitation-actions'

type RequestReviewButtonProps = {
  bookingId: string
}

export function RequestReviewButton({ bookingId }: RequestReviewButtonProps) {
  const [isPending, startTransition] = useTransition()

  function handleClick() {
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
      disabled={isPending}
      onClick={handleClick}
    >
      {isPending ? 'Envoi en cours…' : 'Demander un avis'}
    </button>
  )
}
