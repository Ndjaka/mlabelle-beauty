import { Button } from '@/components/ui/button'
import { PORTFOLIO_PAGE_SIZE } from '@/features/portfolio/utils'

interface PortfolioPaginationProps { page: number; total: number; basePath: string }

export function PortfolioPagination({ page, total, basePath }: PortfolioPaginationProps) {
  const pages = Math.max(1, Math.ceil(total / PORTFOLIO_PAGE_SIZE))
  if (!total) return null
  return (
    <nav aria-label="Pagination du portfolio" className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-outline-variant pt-5">
      <p className="text-sm text-foreground/65">{total} réalisation{total > 1 ? 's' : ''} · Page {page} sur {pages}</p>
      {pages > 1 && <div className="flex gap-2">
        <Button href={`${basePath}?page=${page - 1}`} disabled={page <= 1} variant="outline" size="sm">Précédente</Button>
        <Button href={`${basePath}?page=${page + 1}`} disabled={page >= pages} variant="outline" size="sm">Suivante</Button>
      </div>}
    </nav>
  )
}
