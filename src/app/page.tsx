import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { getSessionUser } from '@/lib/auth'
import { isDemoMode } from '@/lib/config'
import { getStore } from '@/lib/data'
import { summarizeMarket } from '@/lib/data/market'
import { PAYMENT_METHODS, paymentMethodLabel } from '@/lib/constants'
import { maxOrderFor } from '@/lib/data/rules'
import { FIAT, formatCompact, formatPrice, formatUsdt } from '@/lib/format'
import { takerVerb } from '@/components/ads/offer-action'
import { OfferCard } from '@/components/ads/offer-card'
import { Faq } from '@/components/home/faq'
import { Intro } from '@/components/home/intro'
import { FlyHero, type FlyOffer } from '@/components/home/fly-hero'
import { MarketTicker } from '@/components/home/market-ticker'
import { OfferFan } from '@/components/home/offer-fan'
import { OrderBook } from '@/components/home/order-book'
import {
  RateCalculator,
  type CalcOffer,
} from '@/components/home/rate-calculator'
import { SafeguardsBento } from '@/components/home/safeguards-bento'
import { TradeTrack } from '@/components/home/trade-track'
import { Reveal } from '@/components/motion/reveal'
import { Curve } from '@/components/shared/curve'
import { Stat } from '@/components/shared/stat'
import { Button } from '@/components/ui/button'
import { Marquee } from '@/components/ui/marquee'

/** Fill for a curve that joins the always-dark trade flow band. */
const DARK_BAND = 'dark fill-background dark:fill-card'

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
  const calcOffers: CalcOffer[] = ads.map((ad) => ({
    id: ad.id,
    type: ad.type,
    name: ad.advertiser.full_name ?? ad.advertiser.username,
    price: ad.price,
    min: ad.min_order,
    max: maxOrderFor(ad),
    methods: ad.payment_methods.slice(0, 2).map(paymentMethodLabel).join(' · '),
  }))
  const primaryCta = user
    ? { href: '/dashboard', label: 'Go to dashboard' }
    : { href: '/auth/sign-in', label: isDemoMode ? 'Try the demo' : 'Sign in' }

  return (
    <>
      {summary.bestBuy !== null ? (
        <Intro
          price={formatPrice(summary.bestBuy)}
          pair={`USDT / ${FIAT}`}
          isSample={isDemoMode}
        />
      ) : null}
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
                    summary.bestBuy !== null
                      ? formatPrice(summary.bestBuy)
                      : '–'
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
        id="calculator"
        className="relative scroll-mt-14 overflow-hidden"
      >
        <div aria-hidden className="bg-grid absolute inset-0" />
        <div className="container relative py-20 lg:py-28">
          <SectionHeading
            index="02"
            eyebrow="Work it out"
            title="Type an amount. See who gives you the most."
            description="Every offer whose limits cover your amount is ranked by what you would end up with."
          />
          <Reveal delay={100} className="mt-12">
            <RateCalculator offers={calcOffers} isSample={isDemoMode} />
          </Reveal>
        </div>
        <Curve
          shape="sweep"
          under="fill-background"
          className={featured.length > 0 ? 'fill-muted/40' : DARK_BAND}
        />
      </section>

      {featured.length > 0 ? (
        <section className="overflow-hidden bg-muted/40">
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
            <OfferFan>
              {featured.map((ad) => (
                <OfferCard
                  key={ad.id}
                  ad={ad}
                  className="h-full shadow-xl shadow-black/10"
                />
              ))}
            </OfferFan>
          </div>
          <Curve className={DARK_BAND} />
        </section>
      ) : null}

      <section
        id="how-it-works"
        className="dark scroll-mt-14 bg-background text-foreground dark:bg-card"
      >
        <div className="container py-20 lg:py-28">
          <SectionHeading
            index="04"
            eyebrow="Trade flow"
            title="A trade is one line with three stops."
            description="Each move belongs to exactly one party. That is the whole trust model of an escrowed P2P trade."
          />
          <div className="mt-14 lg:mt-20">
            <TradeTrack />
          </div>
        </div>
      </section>

      <section id="safeguards" className="scroll-mt-14">
        <Curve shape="sweep" hang mirror className={DARK_BAND} />
        <div className="container py-16 lg:py-24">
          <SectionHeading
            index="05"
            eyebrow="Safeguards"
            title="What keeps a trade honest."
          />
          <SafeguardsBento isSample={isDemoMode} />
        </div>
        <Curve shape="sweep" className="fill-muted/30" />
      </section>

      <section id="faq" className="scroll-mt-20 bg-muted/30">
        <div className="container grid gap-10 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:py-28">
          <SectionHeading
            index="06"
            eyebrow="FAQ"
            title="Questions, answered plainly."
            description="What this project is, what it is not, and how the demo works."
          />
          <Faq />
        </div>
        <Curve className="fill-buy" />
      </section>

      <section className="relative overflow-hidden bg-buy text-background">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 opacity-[0.14]"
        >
          <Marquee duration={50} pauseOnHover={false}>
            {PAYMENT_METHODS.map((method) => (
              <span
                key={method.id}
                className="display whitespace-nowrap px-8 text-[7rem] sm:text-[11rem] lg:text-[15rem]"
              >
                {method.label}
                <span className="px-8 lg:px-14">·</span>
              </span>
            ))}
          </Marquee>
        </div>
        <div className="container relative py-24 lg:py-36">
          <Reveal className="grid gap-8">
            <p className="font-mono text-xs uppercase tracking-[0.14em] opacity-80">
              {isDemoMode ? 'No sign-up required' : 'Start here'}
            </p>
            <h2 className="display max-w-5xl text-balance text-6xl sm:text-8xl lg:text-[9.5rem]">
              {isDemoMode
                ? 'Explore it as a buyer or a seller.'
                : 'Ready to trade?'}
            </h2>
            <p className="max-w-xl text-pretty opacity-90 sm:text-lg">
              {isDemoMode
                ? 'One click, no sign-up. Open a trade, walk it through each step, or manage offers.'
                : 'Create an account to open trades, or verify to post your own offers.'}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                className="bg-background text-foreground hover:bg-background/90"
              >
                <Link href={primaryCta.href}>
                  {primaryCta.label}
                  <ArrowRight />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-background/50 hover:bg-background/10 hover:text-background"
              >
                <Link href="/marketplace">Browse offers</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
