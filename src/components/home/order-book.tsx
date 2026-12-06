'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

import type { AdWithAdvertiser } from '@/lib/data/types'
import { FIAT, formatPrice, formatUsdt } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'

const DEPTH = 5

type Intent = 'all' | 'buy' | 'sell'

const INTENTS: { id: Intent; label: string }[] = [
  { id: 'all', label: 'Both sides' },
  { id: 'buy', label: 'I’m buying' },
  { id: 'sell', label: 'I’m selling' },
]

function Row({
  ad,
  maxAmount,
  tone,
  index,
  shown,
  dimmed,
  best,
}: {
  ad: AdWithAdvertiser
  maxAmount: number
  tone: 'buy' | 'sell'
  index: number
  shown: boolean
  dimmed: boolean
  best: boolean
}) {
  const width = Math.max(4, Math.round((ad.amount / maxAmount) * 100))
  return (
    <li
      className={cn(
        'relative overflow-hidden transition-opacity duration-500',
        dimmed && 'opacity-30'
      )}
    >
      <span
        aria-hidden
        className={cn(
          'absolute inset-y-0 right-0 origin-right transition-transform duration-1000 ease-out',
          tone === 'sell' ? 'bg-sell/10' : 'bg-buy/10',
          shown ? 'scale-x-100' : 'scale-x-0'
        )}
        style={{ width: `${width}%`, transitionDelay: `${index * 70}ms` }}
      />
      <span
        aria-hidden
        className="book-scan absolute inset-0"
        style={{ animationDelay: `${index * 0.14}s` }}
      />
      <Link
        href={`/ads/${ad.id}`}
        className={cn(
          'relative grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 px-4 py-2 text-sm transition-colors hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
          best && 'bg-accent/50'
        )}
      >
        <span
          className={cn(
            'num font-medium',
            tone === 'sell' ? 'text-sell' : 'text-buy'
          )}
        >
          {formatPrice(ad.price)}
        </span>
        <span className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
          <span className="truncate">{ad.advertiser.username}</span>
          {best ? (
            <span className="shrink-0 rounded-full bg-foreground px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-background">
              Best for you
            </span>
          ) : null}
        </span>
        <span className="num text-xs">{formatUsdt(ad.amount)}</span>
      </Link>
    </li>
  )
}

/**
 * Compact order-book view of the marketplace: asks (offers selling USDT)
 * above the spread, bids (offers buying USDT) below it. Depth bars grow in
 * when the board is first seen, and the toggle points at the best row for
 * whichever side the visitor is on.
 */
export function OrderBook({
  ads,
  isSample,
}: {
  ads: AdWithAdvertiser[]
  isSample: boolean
}) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [shown, setShown] = useState(false)
  const [intent, setIntent] = useState<Intent>('all')

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true)
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -15% 0px' }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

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
  const bestAsk = asks.at(-1)
  const bestBid = bids[0]

  return (
    <Card ref={ref} className="overflow-hidden shadow-xl shadow-black/5">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <h2 className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider">
          <span
            aria-hidden
            className="size-1.5 animate-pulse-dot rounded-full bg-buy"
          />
          Order book <span className="text-muted-foreground">USDT/{FIAT}</span>
        </h2>
        {isSample ? <Badge variant="outline">Sample data</Badge> : null}
      </div>
      <div
        role="group"
        aria-label="Which side are you on"
        className="grid grid-cols-3 gap-1 border-b bg-muted/50 p-1"
      >
        {INTENTS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={intent === item.id}
            onClick={() => setIntent(item.id)}
            className={cn(
              'rounded-md px-2 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              intent === item.id
                ? 'bg-background shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[5.5rem_1fr_auto] gap-3 px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
        <span>Price</span>
        <span>Advertiser</span>
        <span>USDT</span>
      </div>
      <ul aria-label="Offers selling USDT">
        {asks.map((ad, index) => (
          <Row
            key={ad.id}
            ad={ad}
            maxAmount={maxAmount}
            tone="sell"
            index={index}
            shown={shown}
            dimmed={intent === 'sell'}
            best={intent === 'buy' && ad.id === bestAsk?.id}
          />
        ))}
      </ul>
      <div className="flex items-baseline justify-between gap-3 border-y bg-muted/60 px-4 py-2">
        <span className="eyebrow">Spread</span>
        <span className="num text-sm font-medium">
          {bestAsk !== undefined && bestBid !== undefined
            ? `${formatPrice(bestAsk.price - bestBid.price)} ${FIAT}`
            : '–'}
        </span>
      </div>
      <ul aria-label="Offers buying USDT">
        {bids.map((ad, index) => (
          <Row
            key={ad.id}
            ad={ad}
            maxAmount={maxAmount}
            tone="buy"
            index={asks.length + index}
            shown={shown}
            dimmed={intent === 'buy'}
            best={intent === 'sell' && ad.id === bestBid?.id}
          />
        ))}
      </ul>
    </Card>
  )
}
