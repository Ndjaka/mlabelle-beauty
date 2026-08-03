import Link from 'next/link';

import { Logo } from '@/components/ui/logo';

interface FooterProps {
  variant?: 'default' | 'landing'
}

export function Footer({ variant = 'default' }: FooterProps) {
  const isLanding = variant === 'landing'

  return (
    <footer className={isLanding ? 'w-full border-t border-white/10 bg-[#160f0d] text-white' : 'mt-12 w-full border-t border-neutral bg-background md:mt-20'}>
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-5 px-6 py-8 text-center md:flex-row md:px-20 md:py-10 md:text-left">
        <Link
          href="/"
          aria-label="Retour à l’accueil Mlabelle Beauty"
          className="inline-flex transition-opacity hover:opacity-80"
        >
          <Logo tone={isLanding ? 'light' : 'copper'} size="sm" priority={false} />
        </Link>

        <div className={isLanding ? 'font-sans text-sm leading-[1.7] text-white/55 md:text-right' : 'font-sans text-sm leading-[1.7] text-foreground/60 md:text-right'}>
          <p className="font-label-caps text-[10px] uppercase tracking-[0.2em] text-[#d99a76]">
            Coiffure & Esthétique
          </p>
          <p>© {new Date().getFullYear()} Mlabelle Beauty. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
