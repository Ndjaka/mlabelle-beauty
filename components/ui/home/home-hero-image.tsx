'use client'

import Image from 'next/image'

interface HomeHeroImageProps {
  alt: string
  imageUrl?: string | null
}

export function HomeHeroImage({ alt, imageUrl }: HomeHeroImageProps) {
  const serviceImageUrl = imageUrl?.trim()

  return (
    <Image
      src={serviceImageUrl || '/images/balayage.png'}
      alt={alt}
      fill
      priority
      sizes="100vw"
      className="object-cover object-[58%_center]"
    />
  )
}
