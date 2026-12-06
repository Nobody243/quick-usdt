import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus, Store } from 'lucide-react'

import { requireSeller } from '@/lib/auth'
import { isDemoMode } from '@/lib/config'
import { getStore } from '@/lib/data'
import { MyAdsTable } from '@/components/ads/my-ads-table'
import { EmptyState } from '@/components/shared/empty-state'
import { formatUsdt } from '@/lib/format'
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

  const active = ads.filter((ad) => ad.status === 'active')
  const listed = active.reduce((sum, ad) => sum + ad.amount, 0)

  return (
    <div className="container grid max-w-5xl gap-12 py-10 sm:py-14">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="grid gap-3">
          <p className="eyebrow">Seller</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            My offers
          </h1>
          <p className="max-w-xl text-muted-foreground">
            {ads.length === 0
              ? 'An offer is your standing price. Other traders open trades against it.'
              : `${active.length} live with ${formatUsdt(listed)} USDT listed, ${
                  ads.length - active.length
                } paused.`}
          </p>
          {isDemoMode ? (
            <p className="max-w-xl text-sm text-muted-foreground">
              Demo: your changes are kept in a browser cookie and reset when you
              sign out.
            </p>
          ) : null}
        </div>
        <div className="self-start sm:self-auto">{newOffer}</div>
      </header>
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
