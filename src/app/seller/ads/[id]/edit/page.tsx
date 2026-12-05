import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { requireSeller } from '@/lib/auth'
import { getStore } from '@/lib/data'
import { AdForm } from '@/components/ads/ad-form'
import { PageHeader } from '@/components/shared/page-header'

export const metadata: Metadata = { title: 'Edit offer' }

export default async function EditAdPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user = await requireSeller(`/seller/ads/${id}/edit`)
  const ad = await getStore().getAd(id)
  // Treat other people's offers as missing rather than revealing they exist.
  if (!ad || ad.user_id !== user.id) notFound()

  return (
    <div className="container grid gap-6 py-10">
      <PageHeader
        eyebrow="Seller"
        title="Edit offer"
        description="Changes apply to new trades only. Open trades keep the price they started with."
      />
      <AdForm ad={ad} />
    </div>
  )
}
