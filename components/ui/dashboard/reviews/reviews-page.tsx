'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useTransition, useState } from 'react'
import { toast } from 'sonner'
import { DashboardShell } from '@/components/ui/dashboard/dashboard-shell'
import {
  getDashboardMobileNavItems,
  getDashboardNavItems,
} from '@/components/ui/dashboard/dashboard-navigation'
import { ReviewsContentSection } from '@/components/ui/dashboard/reviews/reviews-content-section'
import { ReviewModal } from '@/components/ui/dashboard/reviews/review-modal'
import { ReviewsPageHeader } from '@/components/ui/dashboard/reviews/reviews-page-header'
import { formatDashboardDateLabel } from '@/features/dashboard/utils'
import {
  deleteReviewAction,
  setReviewPublishedAction,
} from '@/features/reviews/actions'
import type { Review, ReviewPublicationFilter } from '@/types/review'
import type { Service } from '@/types/service'

type ReviewsPageProps = {
  reviews: Review[]
  total: number
  currentPage: number
  currentStatus: ReviewPublicationFilter
  services: Service[]
}

const ITEMS_PER_PAGE = 10

export function ReviewsPage({
  reviews,
  total,
  currentPage,
  currentStatus,
  services,
}: ReviewsPageProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const [selectedReview, setSelectedReview] = useState<Review | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const totalPages = Math.max(1, Math.ceil(total / ITEMS_PER_PAGE))

  function updateFilters(updates: { page?: number; status?: ReviewPublicationFilter }) {
    const params = new URLSearchParams(searchParams.toString())
    if (updates.status !== undefined) {
      if (updates.status === 'all') params.delete('status')
      else params.set('status', updates.status)
    }
    if (updates.page !== undefined) {
      if (updates.page > 1) params.set('page', updates.page.toString())
      else params.delete('page')
    }
    startTransition(() => {
      const queryString = params.toString()
      router.push(queryString ? `${pathname}?${queryString}` : pathname)
    })
  }

  function openCreateModal() {
    setSelectedReview(null)
    setIsModalOpen(true)
  }

  function openEditModal(review: Review) {
    setSelectedReview(review)
    setIsModalOpen(true)
  }

  function handleSaved(isEditing: boolean) {
    toast.success(isEditing ? 'Avis modifié' : 'Avis créé')
    setIsModalOpen(false)
    router.refresh()
  }

  function handleTogglePublished(review: Review) {
    const nextPublishedState = !review.is_published
    setUpdatingId(review.id)
    startTransition(async () => {
      const result = await setReviewPublishedAction(review.id, nextPublishedState)
      setUpdatingId(null)
      if (!result.success) {
        toast.error(result.error ?? 'Impossible de modifier le statut.')
        return
      }
      toast.success(nextPublishedState ? 'Avis publié' : 'Avis masqué')
      router.refresh()
    })
  }

  function handleDelete(review: Review) {
    if (!window.confirm(`Supprimer l’avis de « ${review.client_name} » ?`)) return

    setDeletingId(review.id)
    startTransition(async () => {
      const result = await deleteReviewAction(review.id)
      setDeletingId(null)
      if (!result.success) {
        toast.error(result.error ?? 'Impossible de supprimer l’avis.')
        return
      }
      toast.success('Avis supprimé')
      router.refresh()
    })
  }

  return (
    <DashboardShell
      dateLabel={formatDashboardDateLabel(new Date())}
      navItems={getDashboardNavItems('reviews')}
      mobileNavItems={getDashboardMobileNavItems('reviews')}
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-5 py-6 md:px-8 lg:px-10 lg:py-8">
        <ReviewsPageHeader onCreate={openCreateModal} />
        <ReviewsContentSection
          currentPage={currentPage}
          currentStatus={currentStatus}
          deletingId={deletingId}
          isPending={isPending}
          pageSize={ITEMS_PER_PAGE}
          reviews={reviews}
          total={total}
          totalPages={totalPages}
          updatingId={updatingId}
          onDelete={handleDelete}
          onEdit={openEditModal}
          onPageChange={(page) => updateFilters({ page })}
          onStatusChange={(status) => updateFilters({ status, page: 1 })}
          onTogglePublished={handleTogglePublished}
        />
      </div>

      {isModalOpen && (
        <ReviewModal
          review={selectedReview}
          services={services}
          onClose={() => setIsModalOpen(false)}
          onSaved={handleSaved}
        />
      )}
    </DashboardShell>
  )
}
