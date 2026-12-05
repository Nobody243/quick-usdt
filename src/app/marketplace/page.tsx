import type { Metadata } from 'next'
import Link from 'next/link'
import { SearchX } from 'lucide-react'

import { isDemoMode } from '@/lib/config'
import { PAYMENT_METHOD_IDS, type PaymentMethodId } from '@/lib/constants'
import { getStore } from '@/lib/data'
import type { AdSort } from '@/lib/data/types'
import {
  MarketplaceFilters,
  type MarketplaceQuery,
} from '@/components/ads/marketplace-filters'
import { OffersList } from '@/components/ads/offers-table'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'Marketplace',
  description: 'Browse peer-to-peer offers to buy and sell USDT.',
}

const SORTS: AdSort[] = ['best_price', 'rating', 'amount', 'newest']

type SearchParams = Promise<Record<string, string | string[] | undefined>>

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

/** Normalises untrusted query params into a known-good filter state. */
function parseQuery(params: Awaited<SearchParams>): MarketplaceQuery {
  const method = first(params.method) ?? ''
  const sort = first(params.sort) ?? ''
  const amount = Number(first(params.amount))
  return {
    side: first(params.side) === 'sell' ? 'sell' : 'buy',
    method: (PAYMENT_METHOD_IDS as string[]).includes(method) ? method : 'all',
    amount: Number.isFinite(amount) && amount > 0 ? String(amount) : '',
    sort: (SORTS as string[]).includes(sort) ? sort : 'best_price',
  }
}

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const query = parseQuery(await searchParams)

  const ads = await getStore().listAds({
    // A visitor who wants to buy needs offers that sell, and vice versa.
    type: query.side === 'buy' ? 'sell' : 'buy',
    paymentMethod:
      query.method === 'all' ? undefined : (query.method as PaymentMethodId),
    amount: query.amount ? Number(query.amount) : undefined,
    sort: query.sort as AdSort,
  })

  return (
    <div className="container grid gap-6 py-10">
      <PageHeader
        eyebrow="Marketplace"
        title={query.side === 'buy' ? 'Buy USDT' : 'Sell USDT'}
        description={
          query.side === 'buy'
            ? 'Sample offers from sellers of USDT, cheapest first.'
            : 'Sample offers from traders looking to buy USDT.'
        }
      />

      <MarketplaceFilters query={query} />

      <p className="text-sm text-muted-foreground" role="status">
        <span className="num text-foreground">{ads.length}</span>{' '}
        {ads.length === 1 ? 'offer' : 'offers'}
        {isDemoMode ? ' · fictional sample data' : ''}
      </p>

      {ads.length > 0 ? (
        <OffersList ads={ads} />
      ) : (
        <EmptyState
          icon={SearchX}
          title="No offers match these filters"
          description="Try a different amount or payment method, or clear the filters to see everything."
          action={
            <Button asChild variant="outline">
              <Link href={`/marketplace?side=${query.side}`}>
                Clear filters
              </Link>
            </Button>
          }
        />
      )}
    </div>
  )
}
