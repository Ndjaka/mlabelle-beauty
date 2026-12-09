'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { PortfolioImage } from './portfolio-image'
import { PortfolioDialog } from './portfolio-dialog'
import { getPortfolioBookingPath } from '@/features/portfolio/utils'
import type { PortfolioItem } from '@/types/portfolio'

interface PortfolioGalleryProps { items: PortfolioItem[]; today: string }

export function PortfolioGallery({ items, today }: PortfolioGalleryProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selectedIndex = items.findIndex((item) => item.id === selectedId)
  const selected = items[selectedIndex]
  const bookingPath = selected ? getPortfolioBookingPath(selected, today) : null

  if (!items.length) {
    return <p className="border border-dashed border-outline-variant px-6 py-12 text-center text-foreground/65">Nos réalisations seront bientôt disponibles ici.</p>
  }
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <button key={item.id} type="button" onClick={() => setSelectedId(item.id)} aria-label={`Agrandir ${item.title}`} className="group relative block aspect-[4/3] overflow-hidden bg-surface-container-low text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary">
            <PortfolioImage src={item.image_url} alt={item.title} />
            <span className="absolute inset-0 flex items-end bg-gradient-to-t from-black/80 via-transparent to-transparent p-5">
              <span>
                <span className="block break-words font-serif text-2xl text-white">{item.title}</span>
                <span className="mt-1 block text-xs uppercase tracking-widest text-white/85">Voir la réalisation</span>
              </span>
            </span>
          </button>
        ))}
      </div>
      {selected && (
        <PortfolioDialog title={selected.title} onClose={() => setSelectedId(null)}>
          <div className="relative h-[52dvh] min-h-56 bg-black/95 sm:h-[60dvh]">
            <PortfolioImage src={selected.image_url} alt={selected.title} contain />
          </div>
          <div className="space-y-4 p-5">
            {selected.description && <p className="whitespace-pre-line break-words text-sm leading-7 text-foreground/75">{selected.description}</p>}
            {selected.service && <p className="text-sm text-foreground/65">Prestation : {selected.service.name}</p>}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="sm" disabled={selectedIndex <= 0} onClick={() => setSelectedId(items[selectedIndex - 1].id)}>Précédente</Button>
                <Button type="button" variant="outline" size="sm" disabled={selectedIndex >= items.length - 1} onClick={() => setSelectedId(items[selectedIndex + 1].id)}>Suivante</Button>
              </div>
              {bookingPath && <Button href={bookingPath} size="sm">Réserver cette prestation</Button>}
            </div>
          </div>
        </PortfolioDialog>
      )}
    </>
  )
}
