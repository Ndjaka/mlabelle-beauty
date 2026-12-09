'use client'

import { useState, useTransition, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { addTimeBlockAction } from '@/features/schedule/time-block-actions'
import { formatSalonDateKey } from '@/features/booking/salon-time'
import { MAX_TIME_BLOCK_REASON_LENGTH } from '@/features/schedule/time-block-utils'

const inputClass = 'w-full rounded-md border border-outline-variant bg-transparent px-3 py-2 text-sm text-foreground focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary'

export function AddTimeBlockForm() {
  const router = useRouter()
  const [isPeriod, setIsPeriod] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const today = formatSalonDateKey(new Date())

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const startDate = String(data.get('start_date') ?? '')
    setError(null)
    startTransition(async () => {
      try {
        const result = await addTimeBlockAction({
          start_date: startDate,
          end_date: isPeriod ? String(data.get('end_date') ?? '') : startDate,
          start_time: String(data.get('start_time') ?? ''),
          end_time: String(data.get('end_time') ?? ''),
          reason: String(data.get('reason') ?? ''),
        })
        if (!result.success) {
          setError(result.error ?? 'Impossible d’ajouter ce blocage.')
          return
        }
        toast.success('Plage horaire bloquée')
        form.reset()
        setIsPeriod(false)
        router.refresh()
      } catch {
        setError('Impossible d’ajouter ce blocage. Veuillez réessayer.')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-md border border-outline-variant/30 bg-white p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-foreground">Bloquer une plage horaire</h3>
      <p className="text-sm text-foreground/65">
        Seuls les départs compris entre l’heure de début incluse et l’heure de fin exclue sont bloqués,
        chaque jour de la période, dates incluses (heure de Paris). Une prestation commencée avant
        peut continuer pendant cette plage. Les rendez-vous existants restent conservés.
      </p>
      <fieldset disabled={isPending} className="space-y-3 disabled:opacity-50">
        <div>
          <label htmlFor="block-mode" className="mb-1.5 block text-xs font-medium">Durée du blocage</label>
          <select id="block-mode" value={isPeriod ? 'period' : 'single'} onChange={(event) => setIsPeriod(event.target.value === 'period')} className={inputClass}>
            <option value="single">Une seule date</option>
            <option value="period">Une période de plusieurs jours</option>
          </select>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="block-start-date" className="mb-1.5 block text-xs font-medium">{isPeriod ? 'Date de début' : 'Date'}</label>
            <input id="block-start-date" name="start_date" type="date" min={today} required className={inputClass} />
          </div>
          {isPeriod && (
            <div>
              <label htmlFor="block-end-date" className="mb-1.5 block text-xs font-medium">Date de fin (incluse)</label>
              <input id="block-end-date" name="end_date" type="date" min={today} required className={inputClass} />
            </div>
          )}
          <div>
            <label htmlFor="block-start-time" className="mb-1.5 block text-xs font-medium">Heure de début</label>
            <input id="block-start-time" name="start_time" type="time" required className={inputClass} />
          </div>
          <div>
            <label htmlFor="block-end-time" className="mb-1.5 block text-xs font-medium">Heure de fin</label>
            <input id="block-end-time" name="end_time" type="time" required className={inputClass} />
          </div>
        </div>
        <div>
          <label htmlFor="block-reason" className="mb-1.5 block text-xs font-medium">Motif privé (facultatif)</label>
          <input id="block-reason" name="reason" type="text" placeholder="Ex. : rendez-vous personnel" maxLength={MAX_TIME_BLOCK_REASON_LENGTH} className={inputClass} />
        </div>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
          {isPending ? 'Ajout en cours…' : 'Bloquer ces horaires'}
        </Button>
      </fieldset>
    </form>
  )
}
