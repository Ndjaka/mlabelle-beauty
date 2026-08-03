import { HomeSectionHeading } from '@/components/ui/home/home-section-heading'

const BOOKING_STEPS = [
  {
    number: '01',
    title: 'Choisissez',
    text: 'Parcourez les prestations et sélectionnez celle qui vous correspond.',
  },
  {
    number: '02',
    title: 'Planifiez',
    text: 'Choisissez une date puis un créneau encore disponible.',
  },
  {
    number: '03',
    title: 'Envoyez',
    text: 'Renseignez vos coordonnées et recevez le récapitulatif par e-mail.',
  },
] as const

export function HomeProcess() {
  return (
    <section className="bg-[#211310] py-16 text-white sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1120px] px-6 sm:px-10 lg:px-20">
        <HomeSectionHeading eyebrow="Réservation" title="Votre rendez-vous en 3 étapes." tone="light" />
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {BOOKING_STEPS.map((step) => (
            <li key={step.number} className="border border-white/14 bg-white/[0.035] p-6 sm:p-7">
              <p className="font-serif text-[38px] leading-none text-[#d99a76]">{step.number}</p>
              <h3 className="mt-5 font-serif text-[27px] text-white">{step.title}</h3>
              <p className="mt-3 text-[13px] leading-6 text-white/62">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
