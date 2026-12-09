'use client'

import Image from 'next/image'
import { useState } from 'react'
import { cn } from '@/lib/utils'

interface PortfolioImageProps { src: string | null; alt: string; contain?: boolean }

export function PortfolioImage({ src, alt, contain = false }: PortfolioImageProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  if (!src || failedUrl === src) {
    return <div className="flex h-full w-full items-center justify-center bg-surface-container-low p-5 text-sm text-foreground/60">Photo indisponible</div>
  }
  return (
    <Image
      src={src} alt={alt} fill unoptimized
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      onError={() => setFailedUrl(src)}
      className={cn(contain ? 'object-contain' : 'object-cover transition duration-500 group-hover:scale-[1.035]')}
    />
  )
}
