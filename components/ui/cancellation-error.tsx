// components/ui/cancellation-error.tsx
// DNA: Booking - Error (Desktop + Mobile) — Stitch ID 169cb77d17914cf08791224ef7614937 / 0203dc659ae847469390f17fc7e7616a

import { Button } from '@/components/ui/button';

interface CancellationErrorProps {
  message: string;
}

export function CancellationError({ message }: CancellationErrorProps) {
  return (
    <main className="flex flex-grow flex-col items-center justify-center px-4 py-8 sm:px-6 md:py-16">
      <div className="w-full max-w-[600px] animate-fade-in space-y-8 text-center md:space-y-12">

        {/* Error icon */}
        <div className="flex justify-center">
          <div className="relative group">
            <div className="absolute inset-0 bg-[#ba1a1a]/5 blur-2xl rounded-full scale-150 transition-transform group-hover:scale-[1.8]" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-[#ba1a1a]/10 bg-[#ffdad6] sm:h-24 sm:w-24">
              <span className="material-symbols-outlined text-[42px] text-[#ba1a1a] sm:text-[48px]">error</span>
            </div>
          </div>
        </div>

        {/* Error messaging */}
        <div className="space-y-4">
          <h1 className="font-serif text-4xl leading-tight text-[var(--foreground)] sm:text-5xl">
            Lien invalide
          </h1>
          <div className="h-px w-4/5 mx-auto bg-gradient-to-r from-transparent via-neutral to-transparent" />
          <p className="mx-auto max-w-[480px] font-sans text-base leading-7 text-[var(--outline)] sm:text-lg">
            {message}
          </p>
        </div>

        {/* Help card */}
        <div className="w-full space-y-3 border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-5 text-left sm:p-6">
          <p className="label-caps text-[var(--foreground)] tracking-[0.15em]">BESOIN D&apos;AIDE ?</p>
          <p className="font-sans text-base leading-7 text-[var(--outline)]">
            Si vous pensez qu&apos;il s&apos;agit d&apos;une erreur, veuillez contacter directement notre atelier.
          </p>
        </div>

        {/* CTA */}
        <div className="w-full pt-2">
          <Button href="/" className="w-full">
            RETOUR À L&apos;ACCUEIL
          </Button>
        </div>

      </div>
    </main>
  );
}
