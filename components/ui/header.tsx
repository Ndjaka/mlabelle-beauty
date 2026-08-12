'use client';

import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface HeaderProps {
  variant?: "booking" | "default" | "landing";
}

const PUBLIC_NAV_LINKS = [
  { href: "/#a-propos", label: "À propos" },
  { href: "/prestations", label: "Prestations" },
  { href: "/#portfolio", label: "Portfolio" },
  { href: "/avis", label: "Avis" },
] as const;

export function Header({ variant = "default" }: HeaderProps) {
  const router = useRouter();
  const isLanding = variant === "landing";
  const navClassName = isLanding
    ? "absolute top-0 z-50 w-full border-b border-white/12 bg-black/10 text-white backdrop-blur-sm"
    : "sticky top-0 z-50 w-full border-b border-outline-variant/20 bg-background/95 backdrop-blur-md";

  return (
    <nav className={navClassName}>
      <div className={`mx-auto w-full max-w-[1440px] items-center justify-between px-gutter py-4 md:px-xxl md:py-5 ${variant === "booking" ? "hidden md:flex" : "flex"}`}>
        <Link href="/" aria-label="Retour à l’accueil" className="inline-flex">
          <Logo tone={isLanding ? "light" : "copper"} size="md" priority />
        </Link>

        <div className="flex items-center gap-8">
          <div className="hidden items-center gap-7 lg:flex">
            {PUBLIC_NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                  isLanding
                    ? "text-white/76 hover:text-white"
                    : "text-foreground/65 hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <Button
            href="/prestations#prestations-catalog"
            size="sm"
            variant={isLanding ? "outline" : "primary"}
            className={isLanding ? "border-white/45 text-white hover:border-white" : "shadow-md"}
          >
            RÉSERVER
          </Button>
        </div>
      </div>

      {variant === "booking" && (
        <div className="flex md:hidden items-center w-full px-gutter py-3">
          <button onClick={() => router.back()} className="text-foreground p-1 -ml-2 mt-1" aria-label="Retour">
            <span className="material-symbols-outlined text-[24px]">arrow_back</span>
          </button>
          <Link href="/" aria-label="Retour à l’accueil" className="inline-flex">
            <Logo size="xs" priority />
          </Link>
        </div>
      )}
    </nav>
  );
}
