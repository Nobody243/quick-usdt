import Link from 'next/link'

import type { AdWithAdvertiser } from '@/lib/data/types'
import { FIAT, formatPrice, formatUsdt } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'

const DEPTH = 5

function Row({
  ad,
  maxAmount,
  tone,
}: {
  ad: AdWithAdvertiser
  maxAmount: number
  tone: 'buy' | 'sell'
}) {
  const width = Math.max(4, Math.round((ad.amount / maxAmount) * 100))
  return (
    <li className="relative">
      <span
        aria-hidden
        className={cn(
          'absolute inset-y-0 right-0',
          tone === 'sell' ? 'bg-sell/10' : 'bg-buy/10'
        )}
        style={{ width: `${width}%` }}
      />
      <Link
        href={`/ads/${ad.id}`}
        className="relative grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 px-4 py-1.5 text-sm transition-colors hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <span
          className={cn(
            'num font-medium',
            tone === 'sell' ? 'text-sell' : 'text-buy'
          )}
        >
          {formatPrice(ad.price)}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {ad.advertiser.username}
        </span>
        <span className="num text-xs">{formatUsdt(ad.amount)}</span>
      </Link>
    </li>
  )
}

/**
 * Compact order-book view of the marketplace: asks (offers selling USDT)
 * above the spread, bids (offers buying USDT) below it.
 */
export function OrderBook({
  ads,
  isSample,
}: {
  ads: AdWithAdvertiser[]
  isSample: boolean
}) {
  const asks = ads
    .filter((ad) => ad.type === 'sell')
    .sort((a, b) => a.price - b.price)
    .slice(0, DEPTH)
    .reverse()
  const bids = ads
    .filter((ad) => ad.type === 'buy')
    .sort((a, b) => b.price - a.price)
    .slice(0, DEPTH)
  const maxAmount = Math.max(
    1,
    ...asks.map((a) => a.amount),
    ...bids.map((a) => a.amount)
  )
  const bestAsk = asks.at(-1)?.price
  const bestBid = bids[0]?.price

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <h2 className="font-mono text-xs uppercase tracking-wider">
          Order book <span className="text-muted-foreground">USDT/{FIAT}</span>
        </h2>
        {isSample ? <Badge variant="outline">Sample data</Badge> : null}
      </div>
      <div className="grid grid-cols-[5.5rem_1fr_auto] gap-3 px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
        <span>Price</span>
        <span>Advertiser</span>
        <span>USDT</span>
      </div>
      <ul aria-label="Offers selling USDT">
        {asks.map((ad) => (
          <Row key={ad.id} ad={ad} maxAmount={maxAmount} tone="sell" />
        ))}
      </ul>
      <div className="flex items-baseline justify-between gap-3 border-y bg-muted/60 px-4 py-2">
        <span className="eyebrow">Spread</span>
        <span className="num text-sm font-medium">
          {bestAsk !== undefined && bestBid !== undefined
            ? `${formatPrice(bestAsk - bestBid)} ${FIAT}`
            : '–'}
        </span>
      </div>
      <ul aria-label="Offers buying USDT">
        {bids.map((ad) => (
          <Row key={ad.id} ad={ad} maxAmount={maxAmount} tone="buy" />
        ))}
      </ul>
    </Card>
  )
}
