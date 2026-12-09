'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface PortfolioDialogProps {
  title: string
  children: ReactNode
  onClose: () => void
  busy?: boolean
  className?: string
}

export function PortfolioDialog({ title, children, onClose, busy = false, className }: PortfolioDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); if (!busy) onClose() }}
      onClick={(event) => { if (event.target === event.currentTarget && !busy) onClose() }}
      className={cn('m-auto max-h-[90dvh] w-[calc(100vw-2rem)] max-w-5xl overflow-y-auto border border-outline-variant bg-background p-0 text-foreground shadow-2xl backdrop:bg-black/70', className)}
    >
      <div>
        <div className="flex items-center justify-between gap-4 border-b border-outline-variant p-5">
          <h2 id={titleId} className="min-w-0 break-words font-serif text-2xl">{title}</h2>
          <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={onClose} aria-label="Fermer la fenêtre">
            <span className="material-symbols-outlined" aria-hidden="true">close</span>
          </Button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
