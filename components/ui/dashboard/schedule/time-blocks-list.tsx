'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { removeTimeBlockAction } from '@/features/schedule/time-block-actions'
import { formatTimeBlockPeriod } from '@/features/schedule/time-block-utils'
import type { TimeBlockWithConflicts } from '@/types/schedule'

type TimeBlocksListProps = { blocks: TimeBlockWithConflicts[] }

export function TimeBlocksList({ blocks }: TimeBlocksListProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleDelete(id: string) {
    startTransition(async () => {
      try {
        const result = await removeTimeBlockAction(id)
        if (!result.success) {
          toast.error(result.error ?? 'Impossible de supprimer ce blocage.')
          return
        }
        toast.success('Blocage supprimé')
        router.refresh()
      } catch {
        toast.error('Impossible de supprimer ce blocage. Veuillez réessayer.')
      }
    })
  }

  if (blocks.length === 0) {
    return <p className="border border-dashed border-outline-variant px-4 py-6 text-center text-sm text-foreground/55">Aucune plage horaire bloquée.</p>
  }

  return (
    <ul className="space-y-3">
      {blocks.map((block) => (
        <li key={block.id} className="space-y-3 rounded-md border border-outline-variant/30 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-sm font-medium text-foreground">{formatTimeBlockPeriod(block)}</p>
              <p className="text-sm text-foreground/75">
                {block.start_time.slice(0, 5)} – {block.end_time.slice(0, 5)}
                {block.start_date !== block.end_date && ' chaque jour'}
              </p>
              {block.reason && <p className="break-words text-xs text-foreground/60">{block.reason}</p>}
            </div>
            <Button type="button" size="sm" variant="ghost" disabled={isPending} onClick={() => handleDelete(block.id)} aria-label={`Supprimer le blocage ${formatTimeBlockPeriod(block)} de ${block.start_time.slice(0, 5)} à ${block.end_time.slice(0, 5)}`}>
              Supprimer
            </Button>
          </div>
          {block.conflictCount > 0 && (
            <div role="status" className="border-l-2 border-amber-600 bg-amber-50 p-3 text-sm text-amber-950">
              <p>{block.conflictCount} rendez-vous en cours ou à venir {block.conflictCount === 1 ? 'commence' : 'commencent'} dans cette plage bloquée. Aucune annulation automatique : contactez les clients si nécessaire.</p>
              <Button href="/reservations" variant="ghost" size="sm" className="mt-1">Voir les réservations</Button>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
