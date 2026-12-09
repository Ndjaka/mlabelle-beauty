'use client'

import { useEffect, useRef, useState } from 'react'
import { validatePortfolioImage } from '@/features/portfolio/utils'

export function usePortfolioImage(initialUrl: string | null) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState(initialUrl)
  const [error, setError] = useState<string | null>(null)
  const objectUrl = useRef<string | null>(null)
  useEffect(() => () => { if (objectUrl.current) URL.revokeObjectURL(objectUrl.current) }, [])

  function select(next: File | null) {
    const invalid = next ? validatePortfolioImage(next) : null
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    objectUrl.current = next && !invalid ? URL.createObjectURL(next) : null
    setFile(invalid ? null : next)
    setPreview(objectUrl.current ?? initialUrl)
    setError(invalid)
  }
  return { file, preview, error, select }
}
