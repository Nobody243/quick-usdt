'use client'

import { useId, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowUpDown } from 'lucide-react'

import { FIAT, formatFiat, formatPrice, formatUsdt } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

export interface CalcOffer {
  id: string
  type: 'buy' | 'sell'
  name: string
  price: number
  min: number
  max: number
  methods: string
}

type Side = 'buy' | 'sell'

const PRESETS: Record<Side, number[]> = {
  buy: [25000, 50000, 100000, 250000],
  sell: [100, 250, 500, 1000],
}

interface Quote {
  offer: CalcOffer
  /** What the visitor ends up with: USDT when buying, PKR when selling. */
  result: number
}

/**
 * Type an amount and see what each matching offer would give you. Buying
 * works from a PKR budget; selling works from a USDT amount. Only offers
 * whose order limits cover the amount are ranked.
 */
export function RateCalculator({
  offers,
  isSample,
}: {
  offers: CalcOffer[]
  isSample: boolean
}) {
  const inputId = useId()
  const [side, setSide] = useState<Side>('buy')
  const [text, setText] = useState('50000')
  const amount = Number(text.replace(/[^\d.]/g, '')) || 0

  const { quotes, pool } = useMemo(() => {
    // Buying USDT means taking an offer that sells it, and the other way round.
    const candidates = offers.filter((offer) => offer.type !== side)
    const ranked: Quote[] = candidates
      .map((offer) => {
        const usdt = side === 'buy' ? amount / offer.price : amount
        const fits = usdt >= offer.min && usdt <= offer.max
        return fits
          ? { offer, result: side === 'buy' ? usdt : amount * offer.price }
          : null
      })
      .filter((quote): quote is Quote => quote !== null)
      .sort((a, b) => b.result - a.result)
    return { quotes: ranked, pool: candidates }
  }, [offers, side, amount])

  const best = quotes[0]
  const worst = quotes.at(-1)
  const gap = best && worst ? best.result - worst.result : 0
  const inUnit = side === 'buy' ? FIAT : 'USDT'
  const outUnit = side === 'buy' ? 'USDT' : FIAT
  const format = side === 'buy' ? formatUsdt : formatFiat

  const switchSide = (next: Side) => {
    setSide(next)
    setText(String(PRESETS[next][1]))
  }

  return (
    <div className="grid overflow-hidden rounded-3xl border bg-card shadow-2xl shadow-black/10 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="grid content-start gap-7 p-6 sm:p-9">
        <div
          role="group"
          aria-label="Direction"
          className="grid grid-cols-2 gap-1 rounded-full border bg-muted/60 p-1"
        >
          {(['buy', 'sell'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={side === value}
              onClick={() => switchSide(value)}
              className={cn(
                'rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                side === value
                  ? value === 'buy'
                    ? 'bg-buy text-background'
                    : 'bg-sell text-background'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {value === 'buy' ? 'Buy USDT' : 'Sell USDT'}
            </button>
          ))}
        </div>

        <div className="grid gap-2">
          <label htmlFor={inputId} className="eyebrow">
            {side === 'buy' ? 'You pay' : 'You sell'}
          </label>
          <div className="flex items-baseline gap-3 border-b-2 border-foreground/80 pb-2 focus-within:border-primary-ink">
            <input
              id={inputId}
              inputMode="decimal"
              autoComplete="off"
              value={text}
              onChange={(event) =>
                setText(event.target.value.replace(/[^\d.]/g, '').slice(0, 9))
              }
              className="num w-full min-w-0 bg-transparent text-5xl font-medium tracking-tight outline-none sm:text-6xl"
            />
            <span className="font-mono text-sm text-muted-foreground">
              {inUnit}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRESETS[side].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setText(String(preset))}
                className={cn(
                  'num rounded-full border px-3 py-1 text-xs transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  amount === preset && 'border-foreground bg-accent'
                )}
              >
                {formatFiat(preset)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 text-muted-foreground">
          <span aria-hidden className="h-px flex-1 bg-border" />
          <ArrowUpDown aria-hidden className="size-4" />
          <span aria-hidden className="h-px flex-1 bg-border" />
        </div>

        <div className="grid gap-2" aria-live="polite">
          <p className="eyebrow">
            {side === 'buy' ? 'You get about' : 'You receive about'}
          </p>
          <p className="flex items-baseline gap-3">
            <span
              className={cn(
                'num text-5xl font-medium tracking-tight sm:text-6xl',
                best
                  ? side === 'buy'
                    ? 'text-buy'
                    : 'text-sell'
                  : 'text-muted-foreground'
              )}
            >
              {best ? format(best.result) : '–'}
            </span>
            <span className="font-mono text-sm text-muted-foreground">
              {outUnit}
            </span>
          </p>
          <p className="text-sm text-muted-foreground">
            {best
              ? `At ${formatPrice(best.offer.price)} ${FIAT} per USDT, the best matching price.`
              : 'No offer covers that amount.'}
          </p>
        </div>
      </div>

      <div className="grid content-start gap-5 border-t bg-muted/40 p-6 sm:p-9 lg:border-l lg:border-t-0">
        <div className="flex items-baseline justify-between gap-3">
          <p className="eyebrow">
            {quotes.length} of {pool.length} offers fit
          </p>
          {isSample ? (
            <p className="font-mono text-[11px] text-muted-foreground">
              Sample offers
            </p>
          ) : null}
        </div>

        {quotes.length > 0 ? (
          <ol className="grid gap-2">
            {quotes.slice(0, 4).map((quote, index) => {
              const share =
                gap > 0 && worst
                  ? 0.4 + 0.6 * ((quote.result - worst.result) / gap)
                  : 1
              return (
                <li
                  key={quote.offer.id}
                  className={cn(
                    'relative overflow-hidden rounded-xl border bg-card',
                    index === 0 && 'border-foreground/60'
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      'absolute inset-y-0 left-0 origin-left transition-[width] duration-500 ease-out',
                      side === 'buy' ? 'bg-buy/10' : 'bg-sell/10'
                    )}
                    style={{ width: `${Math.round(share * 100)}%` }}
                  />
                  <div className="relative grid grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3">
                    <span className="num text-xs text-muted-foreground">
                      0{index + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">
                        {quote.offer.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {formatPrice(quote.offer.price)} {FIAT} ·{' '}
                        {quote.offer.methods}
                      </span>
                    </span>
                    <span className="num text-right text-sm font-medium">
                      {format(quote.result)}
                      <span className="ml-1 text-xs font-normal text-muted-foreground">
                        {outUnit}
                      </span>
                    </span>
                  </div>
                </li>
              )
            })}
          </ol>
        ) : (
          <p className="rounded-xl border border-dashed bg-card p-5 text-sm text-muted-foreground">
            {pool.length === 0
              ? 'There are no offers on this side right now.'
              : `Orders on this side run from ${formatUsdt(
                  Math.min(...pool.map((offer) => offer.min))
                )} to ${formatUsdt(
                  Math.max(...pool.map((offer) => offer.max))
                )} USDT. Try an amount inside that range.`}
          </p>
        )}

        {best && quotes.length > 1 ? (
          <p className="rounded-xl bg-foreground px-4 py-3 text-sm text-background">
            Picking the best price over the worst gets you{' '}
            <span className="num font-medium">
              {format(gap)} {outUnit}
            </span>{' '}
            more on this amount.
          </p>
        ) : null}

        {best ? (
          <Button asChild size="lg" className="mt-1 justify-self-start">
            <Link href={`/ads/${best.offer.id}`}>
              Open the best offer
              <ArrowRight />
            </Link>
          </Button>
        ) : null}
      </div>
    </div>
  )
}
