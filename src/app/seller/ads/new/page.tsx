import type { Metadata } from 'next'

import { requireSeller } from '@/lib/auth'
import { AdForm } from '@/components/ads/ad-form'
import { PageHeader } from '@/components/shared/page-header'

export const metadata: Metadata = { title: 'New offer' }

export default async function NewAdPage() {
  await requireSeller('/seller/ads/new')

  return (
    <div className="container grid gap-6 py-10">
      <PageHeader
        eyebrow="Seller"
        title="New offer"
        description="Set your price, how much you are trading and how you want to be paid."
      />
      <AdForm />
    </div>
  )
}
