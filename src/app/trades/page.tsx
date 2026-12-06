import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { requireUser } from '@/lib/auth'
import { getStore } from '@/lib/data'
import { TradeList } from '@/components/trades/trade-list'
import { describeTrade, OpenTradeCard } from '@/components/trades/trade-summary'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = { title: 'Trades' }

function Group({
  id,
  title,
  count,
  hint,
  children,
}: {
  id: string
  title: string
  count: number
  hint: string
  children: React.ReactNode
}) {
  return (
    <section aria-labelledby={id} className="grid gap-4">
      <div className="grid gap-1">
        <h2
          id={id}
          className="flex items-baseline gap-2.5 text-xl font-semibold tracking-tight"
        >
          {title}
          <span className="num text-sm font-normal text-muted-foreground">
            {count}
          </span>
        </h2>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </div>
      {children}
    </section>
  )
}

export default async function TradesPage() {
  const user = await requireUser('/trades')
  const trades = await getStore().listMyTrades()

  const open = trades.filter(
    (t) => t.status === 'pending' || t.status === 'paid'
  )
  const yours = open.filter((t) => describeTrade(t, user.id).mine)
  const theirs = open.filter((t) => !describeTrade(t, user.id).mine)
  const completed = trades.filter((t) => t.status === 'released')
  const cancelled = trades.filter((t) => t.status === 'cancelled')

  const summary =
    open.length === 0
      ? 'You have no open trades.'
      : yours.length === 0
        ? `${open.length} open, none waiting on you.`
        : `${open.length} open, ${yours.length} waiting on you.`

  return (
    <div className="container grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-12 py-10 sm:py-14">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="grid gap-3">
          <p className="eyebrow">Trades</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Your trades
          </h1>
          <p className="text-muted-foreground">{summary}</p>
        </div>
        <Button asChild variant="outline" className="self-start sm:self-auto">
          <Link href="/marketplace">
            Open a new trade
            <ArrowRight />
          </Link>
        </Button>
      </header>

      {trades.length === 0 ? (
        <div className="grid gap-5 rounded-3xl border border-dashed p-6 sm:p-9">
          <div className="grid gap-2">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Nothing here yet.
            </h2>
            <p className="max-w-xl text-muted-foreground">
              Pick an offer in the marketplace, enter an amount and open a
              trade. It will appear here with the next thing to do.
            </p>
          </div>
          <Button asChild size="lg" className="justify-self-start">
            <Link href="/marketplace">
              Browse offers
              <ArrowRight />
            </Link>
          </Button>
        </div>
      ) : null}

      {yours.length > 0 ? (
        <Group
          id="your-turn"
          title="Your turn"
          count={yours.length}
          hint="These trades cannot move until you act."
        >
          <div className="grid gap-4">
            {yours.map((trade) => (
              <OpenTradeCard key={trade.id} trade={trade} userId={user.id} />
            ))}
          </div>
        </Group>
      ) : null}

      {theirs.length > 0 ? (
        <Group
          id="waiting"
          title="Waiting on the other side"
          count={theirs.length}
          hint="Nothing for you to do here yet."
        >
          <div className="grid gap-4">
            {theirs.map((trade) => (
              <OpenTradeCard key={trade.id} trade={trade} userId={user.id} />
            ))}
          </div>
        </Group>
      ) : null}

      {completed.length > 0 ? (
        <Group
          id="completed"
          title="Completed"
          count={completed.length}
          hint="The USDT was released. Open one to see the details or leave a review."
        >
          <TradeList trades={completed} userId={user.id} />
        </Group>
      ) : null}

      {cancelled.length > 0 ? (
        <Group
          id="cancelled"
          title="Cancelled"
          count={cancelled.length}
          hint="Backed out of before payment was marked."
        >
          <TradeList trades={cancelled} userId={user.id} />
        </Group>
      ) : null}
    </div>
  )
}
