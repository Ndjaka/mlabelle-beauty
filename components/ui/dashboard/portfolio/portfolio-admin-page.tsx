'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { DashboardShell } from '@/components/ui/dashboard/dashboard-shell'
import { getDashboardMobileNavItems, getDashboardNavItems } from '@/components/ui/dashboard/dashboard-navigation'
import { PortfolioPagination } from '@/components/ui/portfolio/portfolio-pagination'
import { PortfolioAdminCard } from './portfolio-admin-card'
import { PortfolioFormModal } from './portfolio-form-modal'
import { PortfolioDeleteDialog } from './portfolio-delete-dialog'
import { deletePortfolioAction, movePortfolioAction, publishPortfolioAction } from '@/features/portfolio/actions'
import { PORTFOLIO_PAGE_SIZE } from '@/features/portfolio/utils'
import { formatDashboardDateLabel } from '@/features/dashboard/utils'
import type { PortfolioActionResult, PortfolioItem, PortfolioPageData, PortfolioService } from '@/types/portfolio'

interface PortfolioAdminPageProps extends PortfolioPageData { services: PortfolioService[] }

export function PortfolioAdminPage({ items, page, total, services }: PortfolioAdminPageProps) {
  const router = useRouter()
  const [busy, startTransition] = useTransition()
  const [editor, setEditor] = useState<PortfolioItem | null | undefined>(undefined)
  const [deleting, setDeleting] = useState<PortfolioItem | null>(null)

  function run(action: () => Promise<PortfolioActionResult>, message: string, closeDelete = false) {
    startTransition(async () => {
      try {
        const result = await action()
        if (!result.success) { toast.error(result.error ?? 'Impossible de modifier le portfolio.'); return }
        if (result.warning) toast.warning(result.warning)
        else toast.success(message)
        if (closeDelete) setDeleting(null)
        router.refresh()
      } catch { toast.error('Connexion interrompue. Actualisez la page avant de réessayer.') }
    })
  }

  return (
    <DashboardShell dateLabel={formatDashboardDateLabel(new Date())} navItems={getDashboardNavItems('portfolio')} mobileNavItems={getDashboardMobileNavItems('portfolio')}>
      <div className="mx-auto w-full max-w-[1440px] space-y-7 px-5 py-7 md:px-8 lg:px-10">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="label-caps text-secondary">Galerie de réalisations</p>
            <h1 className="mt-2 font-serif text-4xl">Portfolio</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-foreground/65">Ajoutez vos photos, choisissez leur ordre et publiez les réalisations que vous souhaitez montrer aux clientes.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href="/portfolio" variant="outline" size="sm">Voir la galerie</Button>
            <Button type="button" size="sm" disabled={busy} onClick={() => setEditor(null)}>Ajouter une réalisation</Button>
          </div>
        </header>
        {!items.length ? <div className="border border-dashed border-outline-variant p-10 text-center">
          <h2 className="font-serif text-2xl">Votre portfolio commence ici</h2>
          <p className="mt-3 text-sm text-foreground/65">Ajoutez une première photo. Elle restera en brouillon jusqu’à sa publication.</p>
        </div> : <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-busy={busy}>
          {items.map((item, index) => {
            const position = (page - 1) * PORTFOLIO_PAGE_SIZE + index
            return <PortfolioAdminCard key={item.id} item={item} busy={busy} canMoveUp={position > 0} canMoveDown={position < total - 1}
              onEdit={() => setEditor(item)} onDelete={() => setDeleting(item)}
              onPublish={() => run(() => publishPortfolioAction(item.id, item.updated_at, !item.is_published), item.is_published ? 'Réalisation masquée' : 'Réalisation publiée')}
              onMove={(direction) => run(() => movePortfolioAction(item.id, direction), 'Ordre mis à jour')}
            />
          })}
        </div>}
        <PortfolioPagination page={page} total={total} basePath="/dashboard/portfolio" />
      </div>
      {editor !== undefined && <PortfolioFormModal item={editor} services={services} onClose={() => setEditor(undefined)} />}
      {deleting && <PortfolioDeleteDialog item={deleting} busy={busy} onClose={() => setDeleting(null)} onConfirm={() => run(() => deletePortfolioAction(deleting.id, deleting.updated_at), 'Réalisation supprimée', true)} />}
    </DashboardShell>
  )
}
