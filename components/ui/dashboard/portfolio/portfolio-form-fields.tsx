import { PORTFOLIO_DESCRIPTION_MAX_LENGTH, PORTFOLIO_TITLE_MAX_LENGTH } from '@/features/portfolio/utils'
import type { PortfolioItem, PortfolioService } from '@/types/portfolio'

interface PortfolioFormFieldsProps { item: PortfolioItem | null; services: PortfolioService[] }
const inputClass = 'mt-1.5 w-full border border-outline-variant bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-secondary'

export function PortfolioFormFields({ item, services }: PortfolioFormFieldsProps) {
  return (
    <>
      <div>
        <label htmlFor="portfolio-title" className="text-sm font-medium">Titre *</label>
        <input id="portfolio-title" name="title" required maxLength={PORTFOLIO_TITLE_MAX_LENGTH} defaultValue={item?.title ?? ''} className={inputClass} />
      </div>
      <div>
        <label htmlFor="portfolio-description" className="text-sm font-medium">Description (facultative)</label>
        <textarea id="portfolio-description" name="description" rows={3} maxLength={PORTFOLIO_DESCRIPTION_MAX_LENGTH} defaultValue={item?.description ?? ''} className={inputClass} />
      </div>
      <div>
        <label htmlFor="portfolio-service" className="text-sm font-medium">Prestation associée (facultative)</label>
        <select id="portfolio-service" name="service_id" defaultValue={item?.service_id ?? ''} className={inputClass}>
          <option value="">Aucune prestation associée</option>
          {services.map((service) => <option key={service.id} value={service.id}>{service.name}{!service.is_active ? ' — inactive' : ''}</option>)}
        </select>
      </div>
      <label className="flex items-start gap-3 text-sm">
        <input name="is_published" type="checkbox" defaultChecked={item?.is_published ?? false} className="mt-1 size-4 accent-secondary" />
        <span>Publier sur le site<span className="mt-1 block text-xs leading-5 text-foreground/60">Une réalisation non publiée reste visible uniquement dans l’administration.</span></span>
      </label>
    </>
  )
}
