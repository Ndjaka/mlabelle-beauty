'use client'

import { useState, useTransition, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { PortfolioDialog } from '@/components/ui/portfolio/portfolio-dialog'
import { PortfolioImage } from '@/components/ui/portfolio/portfolio-image'
import { PortfolioFormFields } from './portfolio-form-fields'
import { usePortfolioImage } from '@/hooks/use-portfolio-image'
import { savePortfolioWithImage } from '@/features/portfolio/save-with-image'
import type { PortfolioItem, PortfolioService } from '@/types/portfolio'

interface PortfolioFormModalProps { item: PortfolioItem | null; services: PortfolioService[]; onClose: () => void }

export function PortfolioFormModal({ item, services, onClose }: PortfolioFormModalProps) {
  const router = useRouter()
  const [id] = useState(() => item?.id ?? crypto.randomUUID())
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const image = usePortfolioImage(item?.image_url ?? null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (image.error) return
    const form = new FormData(event.currentTarget)
    setError(null)
    startTransition(async () => {
      const result = await savePortfolioWithImage({
        id, title: String(form.get('title') ?? ''), description: String(form.get('description') ?? '') || null,
        service_id: String(form.get('service_id') ?? '') || null,
        image_path: item?.image_path ?? '', is_published: form.get('is_published') === 'on',
        expected_updated_at: item?.updated_at ?? null,
      }, image.file)
      if (!result.success) { setError(result.error ?? 'Impossible d’enregistrer la réalisation.'); return }
      if (result.warning) toast.warning(result.warning)
      else toast.success(item ? 'Réalisation modifiée' : 'Réalisation ajoutée')
      router.refresh()
      onClose()
    })
  }

  return (
    <PortfolioDialog title={item ? 'Modifier la réalisation' : 'Ajouter une réalisation'} onClose={onClose} busy={pending} className="max-w-xl">
      <form onSubmit={handleSubmit} className="p-5">
        <fieldset disabled={pending} className="space-y-5 disabled:opacity-60">
          <div>
            {image.preview && <div className="relative mb-4 aspect-[4/3] overflow-hidden bg-surface-container-low"><PortfolioImage src={image.preview} alt="Aperçu de la photo sélectionnée" contain /></div>}
            <label htmlFor="portfolio-photo" className="block text-sm font-medium">Photo *</label>
            <p className="mb-2 mt-1 text-xs text-foreground/60">JPG, PNG ou WebP, 5 Mo maximum.</p>
            <input id="portfolio-photo" type="file" accept="image/jpeg,image/png,image/webp" className="w-full text-sm file:mr-3 file:border file:border-outline-variant file:bg-background file:px-3 file:py-2 file:text-sm" onChange={(event) => image.select(event.target.files?.[0] ?? null)} />
            {image.error && <p role="alert" className="mt-2 text-sm text-red-700">{image.error}</p>}
          </div>
          <PortfolioFormFields item={item} services={services} />
          {error && <p role="alert" className="border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <div className="flex flex-wrap justify-end gap-3 border-t border-outline-variant pt-4">
            <Button type="button" variant="ghost" onClick={onClose}>Annuler</Button>
            <Button type="submit">{pending ? 'Enregistrement…' : 'Enregistrer'}</Button>
          </div>
        </fieldset>
      </form>
    </PortfolioDialog>
  )
}
