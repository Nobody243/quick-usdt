import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  Check,
  Clock,
  Plus,
  Search,
  Store,
  UserRound,
  type LucideIcon,
} from 'lucide-react'

import { requireUser } from '@/lib/auth'
import { isDemoMode } from '@/lib/config'
import { paymentMethodLabel } from '@/lib/constants'
import { getStore } from '@/lib/data'
import { availableActions } from '@/lib/data/rules'
import type { TradeDetail } from '@/lib/data/types'
import {
  FIAT,
  formatCompact,
  formatFiat,
  formatUsdt,
  shortId,
  timeAgo,
} from '@/lib/format'
import { cn } from '@/lib/utils'
import { TradeList } from '@/components/trades/trade-list'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = { title: 'Dashboard' }

const KYC_LABEL = {
  none: { label: 'Not verified', variant: 'outline' },
  pending: { label: 'Verification pending', variant: 'warn' },
  approved: { label: 'Verified seller', variant: 'accent' },
  rejected: { label: 'Verification rejected', variant: 'sell' },
} as const

const STEPS = ['Opened', 'Paid', 'Released']

/** Where a trade stands, in words, from the signed-in user's side. */
function describe(trade: TradeDetail, userId: string) {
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

function Steps({ done }: { done: number }) {
  return (
    <ol className="flex items-center gap-2 sm:gap-3">
      {STEPS.map((step, index) => (
        <li key={step} className="flex items-center gap-2 sm:gap-3">
          {index > 0 ? (
            <span
              aria-hidden
              className={cn(
                'h-px w-5 sm:w-10',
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

function Shortcut({
  href,
  icon: Icon,
  title,
  body,
}: {
  href: string
  icon: LucideIcon
  title: string
  body: string
}) {
  return (
    <li>
      <Link
        href={href}
        className="group flex h-full items-start gap-4 rounded-2xl border bg-card p-5 transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-full border">
          <Icon aria-hidden className="size-4" />
        </span>
        <span className="grid gap-1">
          <span className="flex items-center gap-1.5 font-medium">
            {title}
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform group-hover:translate-x-1"
            />
          </span>
          <span className="text-sm text-muted-foreground">{body}</span>
        </span>
      </Link>
    </li>
  )
}

function SectionTitle({
  id,
  title,
  hint,
  action,
}: {
  id: string
  title: string
  hint?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
      <div className="grid gap-1">
        <h2 id={id} className="text-xl font-semibold tracking-tight">
          {title}
        </h2>
        {hint ? <p className="text-sm text-muted-foreground">{hint}</p> : null}
      </div>
      {action}
    </div>
  )
}

export default async function DashboardPage() {
  const user = await requireUser('/dashboard')
  const store = getStore()
  const isSeller = user.role === 'seller'

  const [trades, myAds] = await Promise.all([
    store.listMyTrades(),
    isSeller ? store.listMyAds() : Promise.resolve([]),
  ])

  const open = trades
    .filter((t) => t.status === 'pending' || t.status === 'paid')
    .map((trade) => ({ trade, info: describe(trade, user.id) }))
    // Trades waiting on this user come first.
    .sort((a, b) => Number(b.info.mine) - Number(a.info.mine))
  const needsAction = open.filter((item) => item.info.mine)
  const focus = open[0]
  const others = open.slice(1)
  const finished = trades.filter(
    (t) => t.status === 'released' || t.status === 'cancelled'
  )
  const completed = trades.filter((t) => t.status === 'released')
  const volume = completed.reduce((sum, t) => sum + t.amount * t.price, 0)
  const activeAds = myAds.filter((ad) => ad.status === 'active')
  const kyc = KYC_LABEL[user.kyc_status]

  const figures = [
    {
      label: 'Waiting on you',
      value: String(needsAction.length),
      hint: `of ${open.length} open ${open.length === 1 ? 'trade' : 'trades'}`,
    },
    {
      label: 'Completed',
      value: String(completed.length),
      hint: `${formatCompact(volume)} ${FIAT} settled`,
    },
    isSeller
      ? {
          label: 'Active offers',
          value: String(activeAds.length),
          hint: `${myAds.length - activeAds.length} paused`,
        }
      : {
          label: 'Your rating',
          value: user.rating ? user.rating.toFixed(1) : '–',
          hint: `from ${user.review_count} reviews`,
        },
  ]

  return (
    <div className="container grid max-w-5xl gap-12 py-10 sm:py-14">
      <header className="grid gap-3">
        <p className="eyebrow">Dashboard</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Hello, {user.full_name ?? user.username}
        </h1>
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className="capitalize">{user.role} account</span>
          <Badge variant={kyc.variant}>{kyc.label}</Badge>
        </p>
        {isDemoMode ? (
          <p className="max-w-2xl text-sm text-muted-foreground">
            You are signed in as the sample {user.role}. Everything below is
            sample data, so open a trade and click through it freely.
          </p>
        ) : null}
      </header>

      <section aria-labelledby="next-step" className="grid gap-4">
        <SectionTitle
          id="next-step"
          title={focus?.info.mine ? 'Your next step' : 'Right now'}
        />
        {focus ? (
          <div
            className={cn(
              'grid gap-8 rounded-3xl border p-6 sm:p-9',
              focus.info.mine
                ? 'border-foreground/70 bg-card shadow-xl shadow-black/5'
                : 'bg-card'
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge variant={focus.info.mine ? 'default' : 'outline'}>
                {focus.info.mine ? 'Your turn' : 'Waiting on the other side'}
              </Badge>
              <span className="font-mono text-xs text-muted-foreground">
                #{shortId(focus.trade.id)} · opened{' '}
                {timeAgo(focus.trade.created_at)}
              </span>
            </div>
            <div className="grid gap-3">
              <h3 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                {focus.info.headline}
              </h3>
              <p className="max-w-xl text-muted-foreground">
                {focus.info.detail}
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y py-6 sm:grid-cols-3">
              <div className="grid gap-1">
                <dt className="eyebrow">
                  {focus.trade.buyer_id === user.id ? 'You get' : 'You release'}
                </dt>
                <dd className="num text-xl font-medium">
                  {formatUsdt(focus.trade.amount)} USDT
                </dd>
              </div>
              <div className="grid gap-1">
                <dt className="eyebrow">
                  {focus.trade.buyer_id === user.id ? 'You pay' : 'You receive'}
                </dt>
                <dd className="num text-xl font-medium">
                  {formatFiat(focus.trade.amount * focus.trade.price)} {FIAT}
                </dd>
              </div>
              <div className="col-span-2 grid gap-1 sm:col-span-1">
                <dt className="eyebrow">Paid by</dt>
                <dd className="text-xl font-medium">
                  {paymentMethodLabel(focus.trade.payment_method)}
                </dd>
              </div>
            </dl>
            <div className="flex flex-wrap items-center justify-between gap-5">
              <Steps done={focus.trade.status === 'pending' ? 1 : 2} />
              <Button asChild size="lg">
                <Link href={`/trades/${focus.trade.id}`}>
                  {focus.info.cta}
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 rounded-3xl border border-dashed p-6 sm:p-9">
            <div className="grid gap-2">
              <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                No open trades.
              </h3>
              <p className="max-w-xl text-muted-foreground">
                Pick an offer in the marketplace, enter an amount and open a
                trade. It will show up here with the next thing to do.
              </p>
            </div>
            <Button asChild size="lg" className="justify-self-start">
              <Link href="/marketplace">
                Browse offers
                <ArrowRight />
              </Link>
            </Button>
          </div>
        )}

        {others.length > 0 ? (
          <ul className="grid gap-2">
            {others.map(({ trade, info }) => (
              <li key={trade.id}>
                <Link
                  href={`/trades/${trade.id}`}
                  className="flex items-center justify-between gap-4 rounded-2xl border bg-card px-5 py-4 transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      className={cn(
                        'grid size-9 shrink-0 place-items-center rounded-full border',
                        info.mine &&
                          'border-foreground bg-foreground text-background'
                      )}
                    >
                      {info.mine ? (
                        <ArrowRight aria-hidden className="size-4" />
                      ) : (
                        <Clock aria-hidden className="size-4" />
                      )}
                    </span>
                    <span className="grid min-w-0 gap-0.5">
                      <span className="font-medium">{info.short}</span>
                      <span className="truncate text-sm text-muted-foreground">
                        <span className="num">
                          {formatUsdt(trade.amount)} USDT
                        </span>{' '}
                        with {info.name}
                      </span>
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5 text-sm font-medium">
                    <span className="hidden sm:inline">Open</span>
                    <ArrowRight aria-hidden className="size-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <dl className="grid gap-y-6 border-y py-7 sm:grid-cols-3 sm:divide-x">
        {figures.map((figure) => (
          <div
            key={figure.label}
            className="flex items-baseline justify-between gap-4 sm:grid sm:justify-start sm:gap-1.5 sm:px-8 sm:first:pl-0"
          >
            <dt className="eyebrow">{figure.label}</dt>
            <dd className="flex items-baseline gap-2 sm:grid sm:gap-1">
              <span className="num text-2xl font-medium sm:text-4xl">
                {figure.value}
              </span>
              <span className="text-xs text-muted-foreground sm:text-sm">
                {figure.hint}
              </span>
            </dd>
          </div>
        ))}
      </dl>

      {finished.length > 0 ? (
        <section aria-labelledby="finished" className="grid gap-4">
          <SectionTitle
            id="finished"
            title="Recently finished"
            hint="Your last completed and cancelled trades."
            action={
              <Button asChild variant="link" size="sm" className="px-0">
                <Link href="/trades">
                  All trades
                  <ArrowRight />
                </Link>
              </Button>
            }
          />
          <TradeList trades={finished.slice(0, 3)} userId={user.id} />
        </section>
      ) : null}

      <section aria-labelledby="shortcuts" className="grid gap-4">
        <SectionTitle id="shortcuts" title="What you can do here" />
        <ul className="grid gap-3 md:grid-cols-3">
          <Shortcut
            href="/marketplace"
            icon={Search}
            title="Browse offers"
            body="Compare prices and open a new trade."
          />
          {isSeller ? (
            <Shortcut
              href="/seller/ads"
              icon={Store}
              title="Manage your offers"
              body={`${activeAds.length} active, ${
                myAds.length - activeAds.length
              } paused. Edit, pause or delete them.`}
            />
          ) : (
            <Shortcut
              href="/kyc"
              icon={Store}
              title={
                user.kyc_status === 'pending'
                  ? 'Check verification'
                  : 'Become a seller'
              }
              body="Posting your own offers needs an identity check."
            />
          )}
          <Shortcut
            href={`/traders/${user.id}`}
            icon={UserRound}
            title="Your public profile"
            body="What other traders see before they trade with you."
          />
        </ul>
        {isSeller ? (
          <Button asChild variant="outline" className="justify-self-start">
            <Link href="/seller/ads/new">
              <Plus />
              Post a new offer
            </Link>
          </Button>
        ) : null}
      </section>
    </div>
  )
}
