import { Button } from '@/components/ui/button';
import { ServiceImage } from '@/components/ui/service-image';
import { formatSalonDateLong, formatSalonTime } from '@/features/booking/salon-time';
import { formatPriceRange } from '@/features/booking/utils';
import type { BookingWithService } from '@/types/booking';

interface CancellationConfirmationProps {
  booking: BookingWithService;
  action: () => Promise<void>;
  errorMessage?: string;
}

export function CancellationConfirmation({
  booking,
  action,
  errorMessage,
}: CancellationConfirmationProps) {
  const startsAt = new Date(booking.starts_at);
  const dateLabel = formatSalonDateLong(startsAt);
  const timeLabel = formatSalonTime(startsAt);
  const priceLabel = formatPriceRange(booking.service.price_cents, booking.service.price_max_cents);
  const durationLabel = `${booking.service.duration_minutes}min`;

  return (
    <main className="flex-grow px-4 py-8 sm:px-6 md:px-10 md:py-16">
      <div className="mx-auto grid w-full max-w-[1040px] animate-fade-in gap-6 md:grid-cols-[0.9fr_1.1fr] md:items-start lg:gap-8">
        <div className="border border-secondary/20 bg-surface-container p-5 shadow-[0_24px_70px_rgba(30,27,21,0.08)] sm:p-7 md:p-10">
          <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#ba1a1a]/20 bg-[#ffdad6] sm:h-14 sm:w-14">
            <span className="material-symbols-outlined text-[28px] text-[#ba1a1a] sm:text-[30px]">
              priority_high
            </span>
          </div>

          <span className="label-caps text-secondary tracking-[0.2em]">
            Annulation
          </span>

          <h1 className="mt-4 font-serif text-4xl leading-tight text-foreground sm:text-5xl md:text-[58px] md:leading-[1.05]">
            Annuler ce rendez-vous ?
          </h1>

          <p className="mt-4 font-sans text-base leading-7 text-foreground/70 md:text-lg md:leading-8">
            Votre rendez-vous restera actif tant que vous n’aurez pas confirmé
            l’annulation.
          </p>

          <div className="mt-6 border-l-4 border-secondary bg-background px-4 py-4 sm:px-5">
            <p className="font-sans text-sm leading-6 text-foreground/70">
              Si vous gardez ce rendez-vous, aucune action n’est nécessaire :
              vous pouvez simplement revenir à l’accueil.
            </p>
          </div>
        </div>

        <section className="border border-outline-variant/70 bg-background p-4 shadow-[0_22px_60px_rgba(30,27,21,0.06)] sm:p-6 md:p-8">
          {errorMessage ? (
            <div className="mb-5 border border-[#ba1a1a]/20 bg-[#ffdad6]/40 p-4">
              <p className="font-sans text-sm leading-6 text-[#ba1a1a] sm:text-[15px]">
                {errorMessage}
              </p>
            </div>
          ) : null}

          <div className="grid gap-4 border-b border-secondary/15 pb-5 sm:grid-cols-[auto_1fr] sm:items-start">
            <ServiceImage
              imageUrl={booking.service.image_url}
              label={booking.service.name}
              variant="sm"
              className="size-16 sm:size-20"
            />
            <div className="min-w-0">
              <span className="label-caps text-secondary">
                Récapitulatif
              </span>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <h2 className="min-w-0 font-serif text-3xl leading-tight text-foreground sm:text-[30px]">
                  {booking.service.name}
                </h2>
                <p className="shrink-0 font-sans text-xl font-semibold leading-tight text-foreground sm:text-right">
                  {priceLabel}
                </p>
              </div>
              <p className="mt-2 font-sans text-sm leading-5 text-foreground/60">
                Demande liée à cette adresse e-mail.
              </p>
            </div>
          </div>

          <div className="grid gap-4 border-b border-secondary/15 py-5 sm:grid-cols-2">
            <div>
              <span className="label-caps mb-1 block text-secondary">
                Date
              </span>
              <span className="font-sans text-base font-semibold leading-7 text-foreground capitalize">
                {dateLabel}
              </span>
            </div>
            <div>
              <span className="label-caps mb-1 block text-secondary">
                Horaire
              </span>
              <span className="font-sans text-base font-semibold leading-7 text-foreground">
                {timeLabel} · {durationLabel}
              </span>
            </div>
          </div>

          <div className="py-5">
            <p className="font-sans text-sm leading-6 text-foreground/65">
              Après confirmation, le créneau sera libéré et un e-mail
              d’annulation vous sera envoyé.
            </p>
          </div>

          <form action={action} className="flex flex-col gap-3 sm:flex-col-reverse">
            <Button
              type="submit"
              className="w-full bg-[#ba1a1a] px-4 hover:bg-[#9f1717]"
            >
              CONFIRMER L&apos;ANNULATION
            </Button>
            <Button href="/" variant="outline" className="w-full px-4">
              CONSERVER MON RENDEZ-VOUS
            </Button>
          </form>
        </section>
      </div>
    </main>
  );
}
