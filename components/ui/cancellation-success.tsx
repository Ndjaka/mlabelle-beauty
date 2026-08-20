// components/ui/cancellation-success.tsx
// DNA: Booking - Cancellation (Desktop + Mobile) — Stitch ID 5165bd983f9f440cab1f8d1c11f4c592 / c6e8cc4ca08d4673bb91a932ffc0ce3c

import { Button } from '@/components/ui/button';
import { formatSalonDateLong, formatSalonTime } from '@/features/booking/salon-time';
import type { BookingWithService } from '@/types/booking';

interface CancellationSuccessProps {
  booking: BookingWithService;
}

export function CancellationSuccess({ booking }: CancellationSuccessProps) {
  const startsAt = new Date(booking.starts_at);
  const dateLabel = formatSalonDateLong(startsAt);
  const timeLabel = formatSalonTime(startsAt);
  const duration = booking.service.duration_minutes;

  return (
    <main className="flex flex-grow items-center justify-center px-4 py-8 sm:px-6 md:py-16">
      <div className="w-full max-w-[600px] animate-fade-in text-center">

        {/* Icon */}
        <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-full border border-[var(--secondary)]/30 sm:mb-6 sm:h-16 sm:w-16">
          <span className="material-symbols-outlined text-3xl text-[var(--secondary)] sm:text-4xl">close</span>
        </div>

        {/* Gold label */}
        <div className="mb-4">
          <span className="label-caps text-[var(--secondary)] tracking-[0.2em]">ANNULATION</span>
        </div>

        {/* Title */}
        <h1 className="mb-4 font-serif text-4xl leading-tight text-[var(--foreground)] md:text-5xl">
          Réservation annulée
        </h1>

        {/* Subtitle */}
        <p className="mb-8 font-sans text-base leading-7 text-[var(--outline)] sm:text-lg md:mb-12">
          Votre rendez-vous a bien été annulé
        </p>

        {/* Booking summary card */}
        <div className="mb-5 border border-[var(--outline-variant)] bg-[var(--surface-container)] p-5 text-left sm:p-7 md:mb-6 md:p-10">
          <div className="mb-4 flex flex-col gap-2 border-b border-[var(--outline-variant)] pb-4 md:flex-row md:items-baseline md:justify-between">
            <span className="label-caps text-[var(--secondary)]">PRESTATION</span>
            <span className="font-serif text-2xl leading-tight text-[var(--foreground)] md:text-right">
              {booking.service.name}
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
            <div>
              <span className="label-caps text-[var(--secondary)] block mb-1">DATE</span>
              <span className="font-sans text-base leading-7 text-[var(--foreground)] capitalize">
                {dateLabel}
              </span>
            </div>
            <div>
              <span className="label-caps text-[var(--secondary)] block mb-1">HORAIRE</span>
              <span className="font-sans text-base leading-7 text-[var(--foreground)]">
                {timeLabel} ({duration} min)
              </span>
            </div>
          </div>
        </div>

        {/* Email note */}
        <div className="mb-10 flex items-start justify-center gap-2 sm:items-center md:mb-16">
          <span className="material-symbols-outlined mt-0.5 text-[18px] text-[var(--outline)] sm:mt-0">mail</span>
          <p className="font-sans text-sm italic leading-6 text-[var(--outline)] sm:text-base">
            Un email de confirmation d&apos;annulation vous a été envoyé
          </p>
        </div>

        {/* CTA */}
        <Button href="/" className="w-full">
          RETOUR À L&apos;ACCUEIL
        </Button>

        {/* Decorative separator */}
        <div className="mt-10 opacity-20 md:mt-16">
          <div className="mx-auto h-px w-1/4 bg-[var(--secondary)]" />
        </div>
      </div>
    </main>
  );
}
