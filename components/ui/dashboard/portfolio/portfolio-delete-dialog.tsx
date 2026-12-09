import { Button } from '@/components/ui/button'
import { PortfolioDialog } from '@/components/ui/portfolio/portfolio-dialog'
import type { PortfolioItem } from '@/types/portfolio'

interface PortfolioDeleteDialogProps { item: PortfolioItem; busy: boolean; onClose: () => void; onConfirm: () => void }

export function PortfolioDeleteDialog({ item, busy, onClose, onConfirm }: PortfolioDeleteDialogProps) {
  return (
    <PortfolioDialog title="Supprimer cette réalisation ?" onClose={onClose} busy={busy} className="max-w-lg">
      <div className="space-y-5 p-5">
        <p className="break-words text-sm leading-7 text-foreground/75">« {item.title} » et sa photo seront supprimées définitivement. Pour la retirer du site tout en la conservant, utilisez « Masquer ».</p>
        <div className="flex justify-end gap-3">
          <Button type="button" variant="ghost" disabled={busy} onClick={onClose}>Annuler</Button>
          <Button type="button" disabled={busy} onClick={onConfirm}>{busy ? 'Suppression…' : 'Supprimer définitivement'}</Button>
        </div>
      </div>
    </PortfolioDialog>
  )
}
