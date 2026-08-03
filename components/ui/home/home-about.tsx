import Image from 'next/image'

import { Button } from '@/components/ui/button'
import { HomeSectionHeading } from '@/components/ui/home/home-section-heading'

export function HomeAbout() {
  return (
    <section id="a-propos" className="scroll-mt-24 bg-[#fffaf4] py-16 sm:py-20 lg:py-28">
      <div className="mx-auto grid w-full max-w-[1240px] gap-10 px-6 sm:px-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-20 lg:px-20">
        <div className="relative mx-auto w-full max-w-[470px]">
          <div className="absolute -bottom-4 -left-4 size-28 border border-[#c88a69]/35 sm:-bottom-6 sm:-left-6 sm:size-40" />
          <div className="relative aspect-[4/5] overflow-hidden bg-[#eee3d8] shadow-[0_24px_70px_rgba(64,35,25,0.14)]">
            <Image
              src="/images/darlene.jpg"
              alt="Darlène, fondatrice de Mlabelle Beauty"
              fill
              sizes="(min-width: 1024px) 430px, 90vw"
              className="object-cover object-top"
            />
          </div>
          <div className="absolute -bottom-5 right-4 bg-[#211310] px-5 py-4 text-white shadow-xl sm:right-8 sm:px-7">
            <p className="font-serif text-[25px] leading-none text-[#e6ad8d]">Darlène</p>
            <p className="mt-1 text-[9px] uppercase tracking-[0.2em] text-white/65">Fondatrice</p>
          </div>
        </div>

        <div className="pt-4 lg:pt-0">
          <HomeSectionHeading
            align="left"
            eyebrow="À propos"
            title="Une mise en beauté qui vous ressemble."
          />
          <div className="mt-7 max-w-[650px] space-y-4 font-sans text-[14px] leading-7 text-foreground/68 sm:text-[15px] sm:leading-8">
            <p>
              Je suis Darlène, fondatrice de Mlabelle Beauty. J’accompagne mes clientes avec une approche simple : écouter, conseiller et créer une mise en beauté qui leur ressemble vraiment.
            </p>
            <p>
              Chaque rendez-vous est pensé comme une expérience personnalisée, dans une ambiance chaleureuse, professionnelle et sans précipitation.
            </p>
            <p>
              Mon objectif n’est pas seulement de réaliser une belle coiffure, mais de vous aider à vous sentir confiante, élégante et pleinement vous-même.
            </p>
          </div>
          <Button href="/prestations" variant="outline" className="mt-8 border-[#b36f55]/45 px-7">
            Voir les prestations
          </Button>
        </div>
      </div>
    </section>
  )
}
