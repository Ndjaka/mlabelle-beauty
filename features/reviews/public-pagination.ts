export function parsePublicReviewPage(value: string | undefined): number {
  const parsedPage = value ? Number.parseInt(value, 10) : 1

  return Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1
}

export function parsePublicReviewPageSize(
  value: string | undefined,
  fallback = 6
): number {
  const parsedPageSize = value ? Number.parseInt(value, 10) : fallback

  if (!Number.isFinite(parsedPageSize) || parsedPageSize < 1) return fallback

  return Math.min(parsedPageSize, 12)
}

export function hasMorePublicReviews(loadedCount: number, total: number): boolean {
  return loadedCount < total
}

export function getNextPublicReviewPage(currentPage: number): number {
  return currentPage + 1
}
