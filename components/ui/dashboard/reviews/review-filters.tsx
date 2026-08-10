import type { ChangeEvent } from 'react'
import type { ReviewPublicationFilter } from '@/types/review'

type ReviewFiltersProps = {
  statusValue: ReviewPublicationFilter
  onStatusChange: (value: ReviewPublicationFilter) => void
}

const statusOptions: Array<{ value: ReviewPublicationFilter; label: string }> = [
  { value: 'all', label: 'Tous les avis' },
  { value: 'published', label: 'Publiés' },
  { value: 'hidden', label: 'Masqués' },
]

export function ReviewFilters({ statusValue, onStatusChange }: ReviewFiltersProps) {
  function handleStatusChange(event: ChangeEvent<HTMLSelectElement>) {
    const option = statusOptions.find((statusOption) => statusOption.value === event.target.value)
    if (option) onStatusChange(option.value)
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
      <select
        value={statusValue}
        onChange={handleStatusChange}
        className="border border-outline-variant bg-surface-container-low py-2 pl-3 pr-8 text-sm text-foreground focus:border-secondary focus:outline-none sm:w-48"
      >
        {statusOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
