import { Button } from '@/components/ui/button'

export function HomeFinalCta() {
  return (
    <section id="reservation" className="scroll-mt-24 bg-[#edc2b0] px-6 py-14 sm:px-10 sm:py-16">
      <div className="mx-auto flex w-full max-w-[1060px] flex-col items-center justify-between gap-7 text-center md:flex-row md:text-left">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8d4c38]">
            Prête à prendre soin de vous ?
          </p>
          <h2 className="mt-3 max-w-[700px] font-serif text-[34px] leading-[1.08] text-[#271511] sm:text-[43px]">
            Choisissez votre prochain moment beauté.
          </h2>
        </div>
        <Button href="/prestations" size="lg" className="w-full shrink-0 md:w-auto">
          Réserver maintenant
        </Button>
      </div>
    </section>
  )
}
