import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

import type { TradeDetail } from '@/lib/data/types'
import { paymentMethodLabel } from '@/lib/constants'
import { FIAT, formatFiat, formatUsdt, shortId, timeAgo } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { SideBadge, TradeStatusBadge } from '@/components/shared/badges'

/** Trades from the point of view of `userId`, as linked rows. */
export function TradeList({
  trades,
  userId,
}: {
  trades: TradeDetail[]
  userId: string
}) {
  return (
    <Card className="overflow-hidden">
      <ul className="divide-y">
        {trades.map((trade) => {
          const isBuyer = trade.buyer_id === userId
          const other = isBuyer ? trade.seller : trade.buyer
          return (
            <li key={trade.id}>
              <Link
                href={`/trades/${trade.id}`}
                className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:grid-cols-[3.5rem_1.2fr_1fr_auto_auto]"
              >
                <span className="hidden sm:block">
                  <SideBadge side={isBuyer ? 'buy' : 'sell'} />
                </span>
                <span className="grid min-w-0 gap-0.5">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    <span className="sm:hidden">
                      <SideBadge side={isBuyer ? 'buy' : 'sell'} />
                    </span>
                    <span className="num">{formatUsdt(trade.amount)} USDT</span>
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    with {other.username} ·{' '}
                    {paymentMethodLabel(trade.payment_method)}
                  </span>
                </span>
                <span className="hidden gap-0.5 sm:grid">
                  <span className="num text-sm">
                    {formatFiat(trade.amount * trade.price)} {FIAT}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    <span className="font-mono">#{shortId(trade.id)}</span> ·{' '}
                    {timeAgo(trade.created_at)}
                  </span>
                </span>
                <span className="justify-self-end">
                  <TradeStatusBadge status={trade.status} />
                </span>
                <ChevronRight
                  aria-hidden
                  className="hidden size-4 text-muted-foreground sm:block"
                />
              </Link>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
