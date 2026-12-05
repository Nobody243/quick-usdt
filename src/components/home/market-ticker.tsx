import type { MarketSummary } from '@/lib/data/market'
import { FIAT, formatCompact, formatPrice } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Marquee } from '@/components/ui/marquee'

interface TickerItem {
  label: string
  value: string
  tone?: 'buy' | 'sell'
}

function buildItems(summary: MarketSummary): TickerItem[] {
  const items: TickerItem[] = []
  if (summary.bestBuy !== null) {
    items.push({
      label: `USDT/${FIAT} best ask`,
      value: formatPrice(summary.bestBuy),
      tone: 'sell',
    })
  }
  if (summary.bestSell !== null) {
    items.push({
      label: `USDT/${FIAT} best bid`,
      value: formatPrice(summary.bestSell),
      tone: 'buy',
    })
  }
  if (summary.spread !== null) {
    items.push({ label: 'Spread', value: formatPrice(summary.spread) })
  }
  items.push(
    { label: 'Open offers', value: String(summary.offerCount) },
    { label: 'Listed', value: `${formatCompact(summary.liquidity)} USDT` }
  )
  for (const method of summary.byMethod) {
    items.push({
      label: `${method.label} from`,
      value: formatPrice(method.best),
    })
  }
  return items
}

/** Scrolling strip of headline numbers derived from the current offers. */
export function MarketTicker({
  summary,
  isSample,
}: {
  summary: MarketSummary
  isSample: boolean
}) {
  const items = buildItems(summary)
  if (summary.offerCount === 0) return null

  return (
    <div className="flex items-stretch border-y bg-card text-xs">
      <div className="z-10 flex shrink-0 items-center gap-2 border-r bg-card px-4 font-mono uppercase tracking-wider text-muted-foreground">
        <span
          aria-hidden
          className="size-1.5 animate-pulse-dot rounded-full bg-primary"
        />
        {isSample ? 'Sample market' : 'Market'}
      </div>
      <Marquee duration={45} className="py-2.5">
        {items.map((item) => (
          <span
            key={item.label}
            className="flex items-center gap-2 whitespace-nowrap px-5"
          >
            <span className="text-muted-foreground">{item.label}</span>
            <span
              className={cn(
                'num font-medium',
                item.tone === 'buy' && 'text-buy',
                item.tone === 'sell' && 'text-sell'
              )}
            >
              {item.value}
            </span>
          </span>
        ))}
      </Marquee>
    </div>
  )
}
