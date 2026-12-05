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
import { paymentMethodLabel } from '@/lib/constants'
import { maxOrderFor } from '@/lib/data/rules'
import { FIAT, formatCompact, formatPrice, formatUsdt } from '@/lib/format'
import { takerVerb } from '@/components/ads/offer-action'
import { OfferCard } from '@/components/ads/offer-card'
import { Faq } from '@/components/home/faq'
import { FlyHero, type FlyOffer } from '@/components/home/fly-hero'
import { MarketTicker } from '@/components/home/market-ticker'
import { OrderBook } from '@/components/home/order-book'
import { Reveal } from '@/components/motion/reveal'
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
  index,
  eyebrow,
  title,
  description,
}: {
  index: string
  eyebrow: string
  title: string
  description?: string
}) {
  return (
    <Reveal className="grid max-w-3xl content-start gap-5">
      <p className="eyebrow flex items-center gap-3">
        <span>{index}</span>
        <span aria-hidden className="h-px w-8 bg-foreground/30" />
        {eyebrow}
      </p>
      <h2 className="display text-balance text-4xl sm:text-5xl lg:text-6xl">
        {title}
      </h2>
      {description ? (
        <p className="max-w-xl text-pretty text-muted-foreground sm:text-lg">
          {description}
        </p>
      ) : null}
    </Reveal>
  )
}

export default async function HomePage() {
  const [ads, user] = await Promise.all([
    getStore().listAds(),
    getSessionUser(),
  ])
  const summary = summarizeMarket(ads)
  const featured = ads.filter((ad) => ad.type === 'sell').slice(0, 3)
  const flight: FlyOffer[] = ads.slice(0, 6).map((ad) => ({
    id: ad.id,
    name: ad.advertiser.full_name ?? ad.advertiser.username,
    action: takerVerb(ad).side === 'buy' ? 'Buy' : 'Sell',
    price: formatPrice(ad.price),
    limits: `${formatUsdt(ad.min_order)} – ${formatUsdt(maxOrderFor(ad))} USDT`,
    methods: ad.payment_methods.slice(0, 2).map(paymentMethodLabel).join(' · '),
  }))
  const primaryCta = user
    ? { href: '/dashboard', label: 'Go to dashboard' }
    : { href: '/auth/sign-in', label: isDemoMode ? 'Try the demo' : 'Sign in' }

  return (
    <>
      <FlyHero
        offers={flight}
        total={ads.length}
        fiat={FIAT}
        isSample={isDemoMode}
      />

      <section id="market" className="scroll-mt-14 border-t">
        <div className="container grid gap-12 py-20 lg:grid-cols-[1fr_0.95fr] lg:gap-16 lg:py-28">
          <div className="grid content-start gap-8">
            <SectionHeading
              index="01"
              eyebrow={`The board · USDT/${FIAT}`}
              title="Every price on one screen."
              description="Asks above, bids below, depth at a glance. Pick a row to open the offer."
            />
            <Reveal delay={80}>
              <dl className="grid max-w-lg grid-cols-3 gap-3 border-t pt-6 sm:gap-6">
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
                <p className="mt-3 text-xs text-muted-foreground">
                  Figures are computed from fictional sample offers.
                </p>
              ) : null}
              <div className="mt-8 flex flex-wrap gap-3">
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
            </Reveal>
          </div>
          <Reveal delay={120}>
            <OrderBook ads={ads} isSample={isDemoMode} />
          </Reveal>
        </div>
        <MarketTicker summary={summary} isSample={isDemoMode} />
      </section>

      <section
        id="how-it-works"
        className="container scroll-mt-20 py-20 lg:py-28"
      >
        <SectionHeading
          index="02"
          eyebrow="How it works"
          title="Three steps from offer to settled trade."
        />
        <ol className="mt-12 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <Reveal
              as="li"
              key={step.title}
              delay={index * 90}
              className="grid content-start gap-4 rounded-2xl border bg-card p-7"
            >
              <div className="flex items-start justify-between">
                <span className="display text-7xl text-foreground/15">
                  0{index + 1}
                </span>
                <span className="grid size-10 place-items-center rounded-full border">
                  <step.icon aria-hidden className="size-4" />
                </span>
              </div>
              <h3 className="display mt-6 text-2xl">{step.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {step.body}
              </p>
            </Reveal>
          ))}
        </ol>
      </section>

      {featured.length > 0 ? (
        <section className="border-y bg-muted/30">
          <div className="container py-20 lg:py-28">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading
                index="03"
                eyebrow="Featured offers"
                title="Lowest prices right now."
                description={
                  isDemoMode
                    ? 'The three cheapest sample offers selling USDT.'
                    : 'The three cheapest offers selling USDT.'
                }
              />
              <Button asChild variant="outline" size="lg">
                <Link href="/marketplace">
                  View all offers
                  <ArrowRight />
                </Link>
              </Button>
            </div>
            <ul className="mt-12 grid gap-4 md:grid-cols-3">
              {featured.map((ad, i) => (
                <Reveal as="li" key={ad.id} delay={i * 90}>
                  <OfferCard ad={ad} className="h-full" />
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section id="escrow" className="container scroll-mt-20 py-20 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="grid content-start gap-6">
            <SectionHeading
              index="04"
              eyebrow="Trade flow"
              title="A trade is a small state machine."
              description="Each trade moves through fixed states, and each move belongs to exactly one party. That is the whole trust model of an escrowed P2P trade."
            />
            <Card className="grid gap-0 overflow-hidden rounded-2xl font-mono text-xs">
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
              <Reveal as="li" key={item.title}>
                <Card className="grid grid-cols-[auto_1fr] gap-5 rounded-2xl p-6">
                  <span className="grid size-10 place-items-center rounded-full border">
                    <item.icon aria-hidden className="size-4" />
                  </span>
                  <div className="grid gap-1.5">
                    <h3 className="display text-xl">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                </Card>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 border-t">
        <div className="container grid gap-10 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:py-28">
          <SectionHeading
            index="05"
            eyebrow="FAQ"
            title="Questions, answered plainly."
            description="What this project is, what it is not, and how the demo works."
          />
          <Faq />
        </div>
      </section>

      <section className="border-t">
        <div className="container py-20 lg:py-28">
          <Reveal className="grid gap-8">
            <h2 className="display max-w-4xl text-balance text-5xl sm:text-7xl lg:text-8xl">
              {isDemoMode
                ? 'Explore it as a buyer or a seller.'
                : 'Ready to trade?'}
            </h2>
            <p className="max-w-xl text-muted-foreground sm:text-lg">
              {isDemoMode
                ? 'One click, no sign-up. Open a trade, walk it through each step, or manage offers.'
                : 'Create an account to open trades, or verify to post your own offers.'}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href={primaryCta.href}>
                  {primaryCta.label}
                  <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/marketplace">Browse offers</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
