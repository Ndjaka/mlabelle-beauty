import { Button } from '@/components/ui/button'

type ReviewInvitationStatusProps = {
  title: string
  message: string
}

export function ReviewInvitationStatus({ title, message }: ReviewInvitationStatusProps) {
  return (
    <div className="mx-auto max-w-2xl border border-outline-variant bg-white p-7 text-center shadow-sm md:p-10">
      <span className="material-symbols-outlined text-4xl text-secondary" aria-hidden="true">
        rate_review
      </span>
      <h1 className="mt-4 font-serif text-4xl text-foreground md:text-5xl">{title}</h1>
      <p className="mx-auto mt-4 max-w-lg leading-7 text-foreground/65">{message}</p>
      <Button className="mt-7" href="/">Retour à l’accueil</Button>
    </div>
  )
}
