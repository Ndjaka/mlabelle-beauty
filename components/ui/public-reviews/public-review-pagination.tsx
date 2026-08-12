import Link from 'next/link'

type PublicReviewPaginationProps = {
  currentPage: number
  pageSize: number
  total: number
}

export function PublicReviewPagination({
  currentPage,
  pageSize,
  total,
}: PublicReviewPaginationProps) {
  if (total === 0) return null

  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const firstVisibleItem = (currentPage - 1) * pageSize + 1
  const lastVisibleItem = Math.min(currentPage * pageSize, total)

  return (
    <nav className="mt-8 hidden items-center justify-between border-t border-white/12 pt-6 md:flex">
      <p className="text-sm text-white/58">
        {firstVisibleItem}–{lastVisibleItem} sur {total} avis
      </p>

      <div className="flex items-center gap-3">
        <PaginationLink
          href={`/avis?page=${Math.max(1, currentPage - 1)}`}
          disabled={currentPage === 1}
          label="Précédent"
        />
        <span className="px-2 text-sm font-semibold text-white">
          {currentPage} / {totalPages}
        </span>
        <PaginationLink
          href={`/avis?page=${Math.min(totalPages, currentPage + 1)}`}
          disabled={currentPage === totalPages}
          label="Suivant"
        />
      </div>
    </nav>
  )
}

function PaginationLink({
  disabled,
  href,
  label,
}: {
  disabled: boolean
  href: string
  label: string
}) {
  if (disabled) {
    return (
      <span className="border border-white/10 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white/25">
        {label}
      </span>
    )
  }

  return (
    <Link
      href={href}
      className="border border-white/20 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:border-[#d99a76]"
    >
      {label}
    </Link>
  )
}
