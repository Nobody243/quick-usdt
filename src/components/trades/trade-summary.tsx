import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'

import { paymentMethodLabel } from '@/lib/constants'
import { availableActions } from '@/lib/data/rules'
import type { TradeDetail } from '@/lib/data/types'
import { FIAT, formatFiat, formatUsdt, shortId, timeAgo } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const STEPS = ['Opened', 'Paid', 'Released']

/** Where a trade stands, in words, from the signed-in user's side. */
export function describeTrade(trade: TradeDetail, userId: string) {
  const isBuyer = trade.buyer_id === userId
  const other = isBuyer ? trade.seller : trade.buyer
  const name = other.full_name ?? other.username
  const fiat = `${formatFiat(trade.amount * trade.price)} ${FIAT}`
  const method = paymentMethodLabel(trade.payment_method)
  const mine = availableActions(trade, userId).some(
    (action) => action !== 'cancel'
  )

  if (trade.status === 'pending') {
    return isBuyer
      ? {
          mine,
          name,
          headline: `Pay ${name} ${fiat}`,
          detail: `Send it by ${method}, then mark the trade as paid.`,
          short: 'Your turn: pay, then mark it paid',
          cta: 'Go to payment step',
        }
      : {
          mine,
          name,
          headline: `Waiting for ${name} to pay`,
          detail: `They owe you ${fiat} by ${method}. Nothing for you to do yet.`,
          short: 'Waiting for the buyer to pay',
          cta: 'View trade',
        }
  }
  return isBuyer
    ? {
        mine,
        name,
        headline: `Waiting for ${name} to release`,
        detail: `You marked ${fiat} as paid. The seller confirms it and releases your USDT.`,
        short: 'Waiting for the seller to release',
        cta: 'View trade',
      }
    : {
        mine,
        name,
        headline: `Confirm ${fiat} from ${name}`,
        detail: `Check that the ${method} payment arrived, then release the USDT.`,
        short: 'Your turn: confirm and release',
        cta: 'Review and release',
      }
}

export function TradeSteps({ done }: { done: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-2 sm:gap-x-3">
      {STEPS.map((step, index) => (
        <li key={step} className="flex items-center gap-2 sm:gap-3">
          {index > 0 ? (
            <span
              aria-hidden
              className={cn(
                'hidden h-px w-5 min-[360px]:block sm:w-10',
                index < done ? 'bg-buy' : 'bg-border'
              )}
            />
          ) : null}
          <span
            className={cn(
              'grid size-6 shrink-0 place-items-center rounded-full border font-mono text-[11px]',
              index < done && 'border-buy bg-buy text-background',
              index === done && 'border-foreground',
              index > done && 'text-muted-foreground'
            )}
          >
            {index < done ? (
              <Check aria-hidden className="size-3.5" />
            ) : (
              index + 1
            )}
          </span>
          <span
            className={cn(
              'text-xs sm:text-sm',
              index === done ? 'font-medium' : 'text-muted-foreground'
            )}
          >
            {step}
          </span>
        </li>
      ))}
    </ol>
  )
}

/** One open trade as a card: whose turn it is, what happens next, one button. */
export function OpenTradeCard({
  trade,
  userId,
}: {
  trade: TradeDetail
  userId: string
}) {
  const info = describeTrade(trade, userId)
  const isBuyer = trade.buyer_id === userId
  return (
    <article
      className={cn(
        'grid gap-6 rounded-3xl border bg-card p-6 sm:p-8',
        info.mine && 'border-foreground/70 shadow-xl shadow-black/5'
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Badge variant={info.mine ? 'default' : 'outline'}>
          {info.mine ? 'Your turn' : 'Waiting on the other side'}
        </Badge>
        <span
          suppressHydrationWarning
          className="font-mono text-xs text-muted-foreground"
        >
          #{shortId(trade.id)} · opened {timeAgo(trade.created_at)}
        </span>
      </div>
      <div className="grid gap-2">
        <h3 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
          {info.headline}
        </h3>
        <p className="max-w-xl text-muted-foreground">{info.detail}</p>
      </div>
      <dl className="flex flex-wrap gap-x-10 gap-y-4 border-y py-5">
        <div className="grid gap-1">
          <dt className="eyebrow">{isBuyer ? 'You get' : 'You release'}</dt>
          <dd className="num text-lg font-medium">
            {formatUsdt(trade.amount)} USDT
          </dd>
        </div>
        <div className="grid gap-1">
          <dt className="eyebrow">{isBuyer ? 'You pay' : 'You receive'}</dt>
          <dd className="num text-lg font-medium">
            {formatFiat(trade.amount * trade.price)} {FIAT}
          </dd>
        </div>
        <div className="grid gap-1">
          <dt className="eyebrow">Paid by</dt>
          <dd className="text-lg font-medium">
            {paymentMethodLabel(trade.payment_method)}
          </dd>
        </div>
      </dl>
      <div className="flex flex-wrap items-center justify-between gap-5">
        <TradeSteps done={trade.status === 'pending' ? 1 : 2} />
        <Button asChild size="lg" variant={info.mine ? 'default' : 'outline'}>
          <Link href={`/trades/${trade.id}`}>
            {info.cta}
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </article>
  )
}
