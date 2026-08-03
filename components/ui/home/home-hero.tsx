import { Button } from '@/components/ui/button'
import { HomeHeroImage } from '@/components/ui/home/home-hero-image'

const HERO_HIGHLIGHTS = [
  'Réservation en ligne',
  'Prestations personnalisées',
  'Confirmation par e-mail',
] as const

interface HomeHeroProps {
  imageLabel?: string | null
  imageUrl?: string | null
}

export function HomeHero({ imageLabel, imageUrl }: HomeHeroProps) {
  const heroImageAlt = imageLabel
    ? `Résultat de la prestation ${imageLabel}`
    : 'Résultat d’une mise en beauté capillaire'

  return (
    <section className="relative isolate min-h-[720px] overflow-hidden bg-[#160f0d] text-white sm:min-h-[760px] lg:min-h-[720px]">
      <HomeHeroImage
        imageUrl={imageUrl}
        alt={heroImageAlt}
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(15,9,8,0.97)_0%,rgba(18,10,9,0.87)_42%,rgba(18,10,9,0.28)_78%,rgba(18,10,9,0.12)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(17,10,9,0.76)_0%,transparent_48%)] lg:hidden" />

      <div className="relative mx-auto flex min-h-[720px] w-full max-w-[1440px] items-end px-6 pb-14 pt-36 sm:min-h-[760px] sm:px-10 sm:pb-20 lg:min-h-[720px] lg:items-center lg:px-20 lg:pb-12 lg:pt-32">
        <div className="max-w-[700px]">
          <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.28em] text-[#e6ad8d] sm:text-[11px]">
            Expertise · Écoute · Élégance
          </p>
          <h1 className="mt-5 font-serif text-[48px] leading-[0.96] tracking-[-0.035em] text-white sm:text-[64px] lg:text-[78px] xl:text-[88px]">
            Votre beauté,
            <span className="block text-[#e6ad8d]">sublimée avec soin.</span>
          </h1>
          <p className="mt-6 max-w-[560px] font-sans text-[15px] leading-7 text-white/78 sm:text-[17px] sm:leading-8">
            Des prestations pensées pour révéler votre style et vous offrir un moment rien qu’à vous.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              href="/prestations"
              size="lg"
              className="bg-[#d99a76] text-[#1b110e] hover:bg-[#e8b296]"
            >
              Découvrir les prestations
            </Button>
            <Button
              href="/prestations#prestations-catalog"
              variant="outline"
              size="lg"
              className="border-white/45 text-white hover:border-white"
            >
              Prendre rendez-vous
            </Button>
          </div>

          <ul className="mt-9 grid gap-3 border-t border-white/18 pt-5 text-[11px] uppercase tracking-[0.12em] text-white/70 sm:grid-cols-3">
            {HERO_HIGHLIGHTS.map((highlight) => (
              <li key={highlight} className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-[#d99a76]" />
                {highlight}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
