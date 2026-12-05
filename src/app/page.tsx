import Link from 'next/link'
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  ListFilter,
  Lock,
  ScrollText,
  Star,
} from 'lucide-react'

import { getSessionUser } from '@/lib/auth'
import { isDemoMode } from '@/lib/config'
import { getStore } from '@/lib/data'
import { summarizeMarket } from '@/lib/data/market'
import { FIAT, formatCompact, formatPrice } from '@/lib/format'
import { OfferCard } from '@/components/ads/offer-card'
import { Faq } from '@/components/home/faq'
import { MarketTicker } from '@/components/home/market-ticker'
import { OrderBook } from '@/components/home/order-book'
import { Stat } from '@/components/shared/stat'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

const STEPS = [
  {
    icon: ListFilter,
    title: 'Find an offer',
    body: 'Filter by side, amount and payment method. Every offer shows its price, limits and the advertiser’s track record up front.',
  },
  {
    icon: Banknote,
    title: 'Open a trade and pay',
    body: 'Enter an amount within the offer’s limits. The buyer pays the seller directly, then marks the trade as paid.',
  },
  {
    icon: Lock,
    title: 'Seller releases',
    body: 'The seller confirms the payment arrived and releases the USDT. Both sides can then leave a review.',
  },
]

const SAFEGUARDS = [
  {
    icon: BadgeCheck,
    title: 'Verified sellers only',
    body: 'Posting offers requires an approved identity check. Buyers can trade without one.',
  },
  {
    icon: ScrollText,
    title: 'One rule set, enforced server-side',
    body: 'Who may pay, release or cancel is decided by database functions and row level security, not by the browser.',
  },
  {
    icon: Star,
    title: 'Reputation from completed trades',
    body: 'Reviews can only be left by the two parties of a completed trade, once each.',
  },
]

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description?: string
}) {
  return (
    <div className="grid max-w-2xl content-start gap-2">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {title}
      </h2>
      {description ? (
        <p className="text-muted-foreground">{description}</p>
      ) : null}
    </div>
  )
}

export default async function HomePage() {
  const [ads, user] = await Promise.all([
    getStore().listAds(),
    getSessionUser(),
  ])
  const summary = summarizeMarket(ads)
  const featured = ads.filter((ad) => ad.type === 'sell').slice(0, 3)
  const primaryCta = user
    ? { href: '/dashboard', label: 'Go to dashboard' }
    : { href: '/auth/sign-in', label: isDemoMode ? 'Try the demo' : 'Sign in' }

  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden className="bg-grid absolute inset-0" />
        <div className="container relative grid items-center gap-10 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
          <div className="grid gap-6">
            <p className="eyebrow">P2P marketplace · USDT/{FIAT}</p>
            <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Peer-to-peer USDT,{' '}
              <span className="text-primary-ink">priced in rupees.</span>
            </h1>
            <p className="max-w-xl text-pretty text-lg text-muted-foreground">
              Compare offers side by side, pick a payment method you
              already use, and follow every trade from open to release.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/marketplace">
                  Browse offers
                  <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href={primaryCta.href}>{primaryCta.label}</Link>
              </Button>
            </div>
            <dl className="mt-2 grid max-w-lg grid-cols-3 gap-3 border-t pt-6 sm:gap-6">
              <Stat
                label="Best ask"
                value={
                  summary.bestBuy !== null ? formatPrice(summary.bestBuy) : '–'
                }
                tone="sell"
              />
              <Stat
                label="Best bid"
                value={
                  summary.bestSell !== null
                    ? formatPrice(summary.bestSell)
                    : '–'
                }
                tone="buy"
              />
              <Stat
                label="Listed"
                value={formatCompact(summary.liquidity)}
                unit="USDT"
              />
            </dl>
            {isDemoMode ? (
              <p className="text-xs text-muted-foreground">
                Figures are computed from fictional sample offers.
              </p>
            ) : null}
          </div>
          <OrderBook ads={ads} isSample={isDemoMode} />
        </div>
        <MarketTicker summary={summary} isSample={isDemoMode} />
      </section>

      <section
        id="how-it-works"
        className="container scroll-mt-20 py-16 lg:py-20"
      >
        <SectionHeading
          eyebrow="How it works"
          title="Three steps from offer to settled trade"
        />
        <ol className="mt-10 grid gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="grid content-start gap-3 bg-card p-6"
            >
              <div className="flex items-center justify-between">
                <span className="grid size-9 place-items-center rounded-md border bg-muted">
                  <step.icon aria-hidden className="size-4 text-primary-ink" />
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  0{index + 1}
                </span>
              </div>
              <h3 className="font-semibold">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {featured.length > 0 ? (
        <section className="border-y bg-muted/40">
          <div className="container py-16 lg:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading
                eyebrow="Featured offers"
                title="Lowest prices right now"
                description={
                  isDemoMode
                    ? 'The three cheapest sample offers selling USDT.'
                    : 'The three cheapest offers selling USDT.'
                }
              />
              <Button asChild variant="outline">
                <Link href="/marketplace">
                  View all offers
                  <ArrowRight />
                </Link>
              </Button>
            </div>
            <ul className="mt-10 grid gap-4 md:grid-cols-3">
              {featured.map((ad) => (
                <li key={ad.id}>
                  <OfferCard ad={ad} className="h-full" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section id="escrow" className="container scroll-mt-20 py-16 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="grid content-start gap-6">
            <SectionHeading
              eyebrow="Trade flow"
              title="A trade is a small state machine"
              description="Each trade moves through fixed states, and each move belongs to exactly one party. That is the whole trust model of an escrowed P2P trade."
            />
            <Card className="grid gap-0 overflow-hidden font-mono text-xs">
              {[
                ['pending', 'paid', 'buyer marks payment sent'],
                ['paid', 'released', 'seller confirms and releases'],
                ['pending', 'cancelled', 'either party backs out'],
              ].map(([from, to, who]) => (
                <div
                  key={`${from}-${to}`}
                  className="grid grid-cols-[auto_auto_auto_1fr] items-center gap-2 border-b px-4 py-3 last:border-0"
                >
                  <span>{from}</span>
                  <ArrowRight aria-hidden className="size-3 text-primary-ink" />
                  <span className="sr-only">to</span>
                  <span>{to}</span>
                  <span className="text-right font-sans text-muted-foreground">
                    {who}
                  </span>
                </div>
              ))}
            </Card>
            <p className="text-sm text-muted-foreground">
              In this project the escrow itself is simulated: releasing a trade
              changes its state and updates reputations, but no USDT is held or
              transferred.
            </p>
          </div>
          <ul className="grid content-start gap-4">
            {SAFEGUARDS.map((item) => (
              <li key={item.title}>
                <Card className="grid grid-cols-[auto_1fr] gap-4 p-5">
                  <span className="grid size-9 place-items-center rounded-md border bg-muted">
                    <item.icon
                      aria-hidden
                      className="size-4 text-primary-ink"
                    />
                  </span>
                  <div className="grid gap-1">
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.body}</p>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 border-t">
        <div className="container grid gap-10 py-16 lg:grid-cols-[0.8fr_1.2fr] lg:py-20">
          <SectionHeading
            eyebrow="FAQ"
            title="Questions, answered plainly"
            description="What this project is, what it is not, and how the demo works."
          />
          <Faq />
        </div>
      </section>

      <section className="border-t">
        <div className="container flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center">
          <div className="grid gap-2">
            <h2 className="text-2xl font-semibold tracking-tight">
              {isDemoMode
                ? 'Explore it as a buyer or a seller'
                : 'Ready to trade?'}
            </h2>
            <p className="text-muted-foreground">
              {isDemoMode
                ? 'One click, no sign-up. Open a trade, walk it through each step, or manage offers.'
                : 'Create an account to open trades, or verify to post your own offers.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href={primaryCta.href}>{primaryCta.label}</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/marketplace">Browse offers</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
