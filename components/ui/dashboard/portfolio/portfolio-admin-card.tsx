import { Button } from '@/components/ui/button'
import { PortfolioImage } from '@/components/ui/portfolio/portfolio-image'
import type { PortfolioItem } from '@/types/portfolio'

interface PortfolioAdminCardProps {
  item: PortfolioItem
  busy: boolean
  canMoveUp: boolean
  canMoveDown: boolean
  onEdit: () => void
  onDelete: () => void
  onPublish: () => void
  onMove: (direction: 'up' | 'down') => void
}

export function PortfolioAdminCard({ item, busy, canMoveUp, canMoveDown, onEdit, onDelete, onPublish, onMove }: PortfolioAdminCardProps) {
  return (
    <article className="overflow-hidden border border-outline-variant bg-surface-container-low">
      <div className="relative aspect-[4/3]"><PortfolioImage src={item.image_url} alt={item.title} /></div>
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="min-w-0 break-words font-serif text-xl">{item.title}</h2>
          <span className={`shrink-0 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide ${item.is_published ? 'bg-green-100 text-green-900' : 'bg-amber-100 text-amber-900'}`}>{item.is_published ? 'Publiée' : 'Brouillon'}</span>
        </div>
        {item.description && <p className="line-clamp-2 break-words text-sm leading-6 text-foreground/65">{item.description}</p>}
        <p className="text-xs text-foreground/60">{item.service?.name ?? 'Aucune prestation associée'}</p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" disabled={busy} onClick={onEdit} aria-label={`Modifier ${item.title}`}>Modifier</Button>
          <Button type="button" size="sm" variant="outline" disabled={busy} onClick={onPublish} aria-label={`${item.is_published ? 'Masquer' : 'Publier'} ${item.title}`}>{item.is_published ? 'Masquer' : 'Publier'}</Button>
          <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={onDelete} aria-label={`Supprimer ${item.title}`}>Supprimer</Button>
        </div>
        <div className="flex items-center justify-between border-t border-outline-variant pt-3">
          <p className="text-xs text-foreground/55">Ordre d’affichage</p>
          <div className="flex gap-1">
            <Button type="button" size="sm" variant="ghost" disabled={busy || !canMoveUp} onClick={() => onMove('up')} aria-label={`Monter ${item.title}`}><span className="material-symbols-outlined" aria-hidden="true">arrow_upward</span></Button>
            <Button type="button" size="sm" variant="ghost" disabled={busy || !canMoveDown} onClick={() => onMove('down')} aria-label={`Descendre ${item.title}`}><span className="material-symbols-outlined" aria-hidden="true">arrow_downward</span></Button>
          </div>
        </div>
      </div>
    </article>
  )
}
