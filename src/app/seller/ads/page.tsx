import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus, Store } from 'lucide-react'

import { requireSeller } from '@/lib/auth'
import { isDemoMode } from '@/lib/config'
import { getStore } from '@/lib/data'
import { MyAdsTable } from '@/components/ads/my-ads-table'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = { title: 'My offers' }

export default async function SellerAdsPage() {
  await requireSeller('/seller/ads')
  const ads = await getStore().listMyAds()

  const newOffer = (
    <Button asChild>
      <Link href="/seller/ads/new">
        <Plus />
        New offer
      </Link>
    </Button>
  )

  return (
    <div className="container grid gap-6 py-10">
      <PageHeader
        eyebrow="Seller"
        title="My offers"
        description={
          isDemoMode
            ? 'Pause, edit or delete offers. In the demo your changes are kept in a browser cookie and reset when you sign out.'
            : 'Pause, edit or delete the offers you have published.'
        }
        actions={newOffer}
      />
      {ads.length > 0 ? (
        <MyAdsTable ads={ads} />
      ) : (
        <EmptyState
          icon={Store}
          title="No offers yet"
          description="Publish your first offer to appear in the marketplace."
          action={newOffer}
        />
      )}
    </div>
  )
}
