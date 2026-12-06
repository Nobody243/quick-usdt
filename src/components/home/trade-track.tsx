'use client'

import { useState } from 'react'
import { Check, CornerDownRight } from 'lucide-react'

import { cn } from '@/lib/utils'
import { useScrollProgress } from '@/components/motion/use-scroll-progress'

const STOPS = [
  {
    state: 'pending',
    actor: 'Taker',
    title: 'Trade opened',
    body: 'An amount inside the offer’s limits is locked to this trade.',
    at: 0,
  },
  {
    state: 'paid',
    actor: 'Buyer',
    title: 'Payment marked sent',
    body: 'The buyer pays the seller directly, then marks the trade as paid.',
    at: 0.5,
  },
  {
    state: 'released',
    actor: 'Seller',
    title: 'USDT released',
    body: 'The seller confirms the money arrived. Both sides can now review.',
    at: 1,
  },
] as const

/**
 * The three states of a trade on one line. A marker travels along it with
 * the scroll and each stop lights up as the marker reaches it.
 */
export function TradeTrack() {
  const [reached, setReached] = useState(STOPS.length - 1)
  const ref = useScrollProgress<HTMLDivElement>(
    { from: 0.8, to: 0.38 },
    (progress) => {
      const next = progress >= 0.97 ? 2 : progress >= 0.48 ? 1 : 0
      setReached((current) => (current === next ? current : next))
    }
  )

  return (
    <div ref={ref} className="trade-track">
      <div className="relative mx-3 h-10 sm:mx-5">
        <span
          aria-hidden
          className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-foreground/20"
        />
        <span
          aria-hidden
          className="trade-track-fill absolute inset-x-0 top-1/2 h-0.5 origin-left -translate-y-1/2 bg-buy"
        />
        {STOPS.map((stop, index) => (
          <span
            key={stop.state}
            aria-hidden
            className={cn(
              'absolute top-1/2 grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 bg-background transition-colors duration-300 sm:size-7',
              index <= reached
                ? 'border-buy bg-buy text-background'
                : 'border-foreground/30 text-transparent'
            )}
            style={{ left: `${stop.at * 100}%` }}
          >
            <Check className="size-3.5" strokeWidth={3} />
          </span>
        ))}
        <span
          aria-hidden
          className="trade-track-dot absolute top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-buy/60 bg-buy/15"
        />
      </div>

      <ol className="mt-6 grid grid-cols-3 gap-3 sm:gap-6">
        {STOPS.map((stop, index) => (
          <li
            key={stop.state}
            className={cn(
              'grid content-start gap-2 transition-opacity duration-500',
              index === 1 && 'text-center',
              index === 2 && 'text-right',
              index <= reached ? 'opacity-100' : 'opacity-35'
            )}
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-buy sm:text-xs">
              {stop.state}
            </p>
            <h3 className="display text-lg sm:text-3xl">{stop.title}</h3>
            <p className="hidden text-sm leading-relaxed text-muted-foreground sm:block">
              {stop.body}
            </p>
            <p
              className={cn(
                'mt-1 inline-flex w-fit items-center rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider sm:text-[11px]',
                index === 1 && 'mx-auto',
                index === 2 && 'ml-auto'
              )}
            >
              {stop.actor}
            </p>
          </li>
        ))}
      </ol>

      <p className="mt-10 flex items-start gap-3 border-t border-dashed pt-6 text-sm text-muted-foreground">
        <CornerDownRight aria-hidden className="mt-0.5 size-4 shrink-0" />
        <span>
          <span className="font-mono text-xs uppercase tracking-wider text-sell">
            cancelled
          </span>{' '}
          is the one way off the line. Either party can back out while the trade
          is still pending, and never after payment is marked.
        </span>
      </p>
    </div>
  )
}
