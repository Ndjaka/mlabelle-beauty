type ReviewStarsProps = {
  rating: number
}

export function ReviewStars({ rating }: ReviewStarsProps) {
  return (
    <span className="inline-flex items-center gap-0.5 text-secondary" aria-label={`${rating} sur 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} className="material-symbols-outlined text-[18px]" aria-hidden="true">
          {index < rating ? 'star' : 'star_outline'}
        </span>
      ))}
    </span>
  )
}
