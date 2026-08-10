import { Button } from '@/components/ui/button'

type ReviewsPageHeaderProps = {
  onCreate: () => void
}

export function ReviewsPageHeader({ onCreate }: ReviewsPageHeaderProps) {
  return (
    <section className="flex flex-col gap-5 border-b border-outline-variant pb-6 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="label-caps text-secondary">Réputation</p>
        <h1 className="mt-3 font-serif text-4xl leading-tight text-foreground md:text-5xl">
          Avis clients
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-foreground/65 md:text-base">
          Gérez les retours clients affichés sur le site : créez, modérez et publiez uniquement les avis validés.
        </p>
      </div>
      <Button onClick={onCreate} className="flex w-full items-center justify-center gap-2 md:w-auto">
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          add
        </span>
        Nouvel avis
      </Button>
    </section>
  )
}
