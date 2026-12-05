import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, CheckCircle2, FlaskConical } from 'lucide-react'

import { requireUser } from '@/lib/auth'
import { paymentMethodLabel } from '@/lib/constants'
import { getStore } from '@/lib/data'
import { availableActions } from '@/lib/data/rules'
import {
  FIAT,
  formatDateTime,
  formatFiat,
  formatPrice,
  formatUsdt,
  shortId,
} from '@/lib/format'
import { SideBadge, TradeStatusBadge } from '@/components/shared/badges'
import { Trader } from '@/components/shared/trader'
import { ReviewForm } from '@/components/trades/review-form'
import { TradeActions } from '@/components/trades/trade-actions'
import { TradeProgress } from '@/components/trades/trade-progress'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export const metadata: Metadata = { title: 'Trade' }

type Params = Promise<{ id: string }>

export default async function TradePage({ params }: { params: Params }) {
  const { id } = await params
  const user = await requireUser(`/trades/${id}`)
  const store = getStore()
  const trade = await store.getTrade(id)
  if (!trade) notFound()

  const isBuyer = trade.buyer_id === user.id
  const other = isBuyer ? trade.seller : trade.buyer
  const actions = availableActions(trade, user.id)
  const isDemo = store.mode === 'demo'

  // Whose move is it? Cancelling is always optional, so it does not count.
  const myMove = actions.some((action) => action !== 'cancel')
  const isOpen = trade.status === 'pending' || trade.status === 'paid'
  const waitingOn = isOpen && !myMove ? other.username : null

  const instruction = !isOpen
    ? null
    : trade.status === 'pending'
      ? isBuyer
        ? `Pay ${formatFiat(trade.amount * trade.price)} ${FIAT} to ${other.username} by ${paymentMethodLabel(trade.payment_method)}, then mark the trade as paid.`
        : `${other.username} has opened this trade and needs to send the payment.`
      : isBuyer
        ? `You marked this trade as paid. ${other.username} will release the USDT after confirming receipt.`
        : `${other.username} marked this trade as paid. Confirm the money arrived, then release the USDT.`

  return (
    <div className="container grid gap-6 py-8">
      <div>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="-ml-3 text-muted-foreground"
        >
          <Link href="/trades">
            <ArrowLeft />
            All trades
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid gap-2">
          <p className="eyebrow">Trade #{shortId(trade.id)}</p>
          <h1 className="flex flex-wrap items-center gap-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            <SideBadge side={isBuyer ? 'buy' : 'sell'} />
            <span className="num">{formatUsdt(trade.amount)} USDT</span>
          </h1>
        </div>
        <TradeStatusBadge status={trade.status} />
      </div>

      {isDemo ? (
        <Alert variant="info">
          <FlaskConical aria-hidden />
          <AlertTitle>Simulated trade</AlertTitle>
          <AlertDescription>
            Nothing here moves money or crypto. Do not send a payment to anyone
            because of this page.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>
                {trade.status === 'released'
                  ? 'Trade completed'
                  : trade.status === 'cancelled'
                    ? 'Trade cancelled'
                    : myMove
                      ? 'Your move'
                      : 'Waiting on the other party'}
              </CardTitle>
              {instruction ? (
                <CardDescription>{instruction}</CardDescription>
              ) : null}
            </CardHeader>
            <CardContent className="grid gap-6">
              <TradeProgress status={trade.status} />
              <TradeActions
                tradeId={trade.id}
                actions={actions}
                canSimulate={isDemo}
                waitingOn={waitingOn}
              />
            </CardContent>
          </Card>

          {trade.status === 'released' ? (
            <Card>
              <CardHeader>
                <CardTitle>Review</CardTitle>
              </CardHeader>
              <CardContent>
                {trade.reviewed_by_me ? (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 aria-hidden className="size-4 text-buy" />
                    You reviewed this trade. Thanks for the feedback.
                  </p>
                ) : (
                  <ReviewForm
                    tradeId={trade.id}
                    counterparty={other.username}
                  />
                )}
              </CardContent>
            </Card>
          ) : null}
        </div>

        <aside className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-3 text-sm">
                {[
                  ['Amount', `${formatUsdt(trade.amount)} USDT`],
                  ['Price', `${formatPrice(trade.price)} ${FIAT}`],
                  [
                    'Total',
                    `${formatFiat(trade.amount * trade.price)} ${FIAT}`,
                  ],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="num">{value}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Payment</dt>
                  <dd>{paymentMethodLabel(trade.payment_method)}</dd>
                </div>
                <div className="flex justify-between gap-4 border-t pt-3">
                  <dt className="text-muted-foreground">Opened</dt>
                  <dd className="text-right">
                    {formatDateTime(trade.created_at)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Last update</dt>
                  <dd className="text-right">
                    {formatDateTime(trade.updated_at)}
                  </dd>
                </div>
              </dl>
              {trade.ad_id ? (
                <Button
                  asChild
                  variant="link"
                  size="sm"
                  className="mt-3 h-auto p-0"
                >
                  <Link href={`/ads/${trade.ad_id}`}>View original offer</Link>
                </Button>
              ) : null}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>{isBuyer ? 'Seller' : 'Buyer'}</CardTitle>
            </CardHeader>
            <CardContent>
              <Trader profile={other} />
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
