'use client'

import Image, { type ImageLoaderProps } from 'next/image'

interface HomeHeroImageProps {
  alt: string
  imageUrl?: string | null
}

function serviceImageLoader({ src }: ImageLoaderProps): string {
  return src
}

export function HomeHeroImage({ alt, imageUrl }: HomeHeroImageProps) {
  const serviceImageUrl = imageUrl?.trim()

  return (
    <Image
      loader={serviceImageUrl ? serviceImageLoader : undefined}
      src={serviceImageUrl || '/images/balayage.png'}
      alt={alt}
      fill
      priority
      unoptimized={Boolean(serviceImageUrl)}
      sizes="100vw"
      className="object-cover object-[58%_center]"
    />
  )
}
