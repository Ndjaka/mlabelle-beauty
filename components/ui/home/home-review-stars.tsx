type HomeReviewStarsProps = {
  rating: number
}

export function HomeReviewStars({ rating }: HomeReviewStarsProps) {
  return (
    <span className="flex shrink-0 items-center gap-1 text-[#e5ad75]" aria-label={`${rating} sur 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} className="text-[18px] leading-none" aria-hidden="true">
          {index < rating ? '★' : '☆'}
        </span>
      ))}
    </span>
  )
}
