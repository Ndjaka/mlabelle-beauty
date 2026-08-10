'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { ReviewInput, ReviewSelect } from '@/components/ui/dashboard/reviews/review-modal-fields'
import { createReviewAction, updateReviewAction } from '@/features/reviews/actions'
import type { Review } from '@/types/review'
import type { Service } from '@/types/service'

type ReviewModalProps = {
  review: Review | null
  services: Service[]
  onClose: () => void
  onSaved: (isEditing: boolean) => void
}

export function ReviewModal({
  review,
  services,
  onClose,
  onSaved,
}: ReviewModalProps) {
  const [clientName, setClientName] = useState(review?.client_name ?? '')
  const [clientEmail, setClientEmail] = useState(review?.client_email ?? '')
  const [rating, setRating] = useState(String(review?.rating ?? 5))
  const [comment, setComment] = useState(review?.comment ?? '')
  const [serviceId, setServiceId] = useState(review?.service_id ?? '')
  const [isPublished, setIsPublished] = useState(review?.is_published ?? false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const isEditing = review !== null

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const values = { clientName, clientEmail, rating, comment, serviceId, isPublished }
    startTransition(async () => {
      const result = review
        ? await updateReviewAction(review.id, values)
        : await createReviewAction(values)

      if (!result.success) {
        setError(result.error ?? 'Une erreur est survenue.')
        return
      }

      onSaved(isEditing)
    })
  }

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 z-40 bg-black/40"
        aria-label="Fermer la fenêtre"
        onClick={onClose}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
        className="fixed left-1/2 top-1/2 z-50 max-h-[calc(100vh-32px)] w-[calc(100vw-32px)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto bg-background shadow-xl"
      >
        <header className="flex items-start justify-between border-b border-outline-variant px-6 py-5">
          <div>
            <p className="label-caps text-secondary">Avis client</p>
            <h2 id="review-modal-title" className="mt-2 font-serif text-2xl text-foreground">
              {isEditing ? 'Modifier l’avis' : 'Nouvel avis'}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Fermer" className="text-foreground/60">
            <span className="material-symbols-outlined" aria-hidden="true">close</span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6">
          {error && <p className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <ReviewInput id="review-client-name" label="Nom cliente *" value={clientName} onChange={setClientName} />
            <ReviewInput id="review-client-email" label="E-mail" type="email" value={clientEmail} onChange={setClientEmail} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <ReviewSelect id="review-rating" label="Note *" value={rating} onChange={setRating}>
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>{value} / 5</option>
              ))}
            </ReviewSelect>
            <ReviewSelect id="review-service" label="Prestation liée" value={serviceId} onChange={setServiceId}>
              <option value="">Avis général</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>{service.name}</option>
              ))}
            </ReviewSelect>
          </div>
          <label className="block" htmlFor="review-comment">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-foreground/65">
              Commentaire *
            </span>
            <textarea
              id="review-comment"
              value={comment}
              rows={5}
              maxLength={1000}
              onChange={(event) => setComment(event.target.value)}
              className="w-full border border-outline-variant bg-transparent px-3 py-3 text-sm leading-6 text-foreground outline-none focus:ring-1 focus:ring-secondary"
              placeholder="Ex. Très satisfaite de ma coiffure..."
            />
          </label>
          <label className="flex items-center gap-3 border border-outline-variant px-4 py-3 text-sm text-foreground/75">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(event) => setIsPublished(event.target.checked)}
              className="size-4 accent-secondary"
            />
            Publier cet avis sur le site
          </label>
          <footer className="flex flex-col-reverse gap-3 border-t border-outline-variant pt-5 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>Annuler</Button>
            <Button type="submit" disabled={isPending}>{isPending ? 'Enregistrement…' : 'Enregistrer'}</Button>
          </footer>
        </form>
      </section>
    </>
  )
}
