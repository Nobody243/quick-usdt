import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, PauseCircle } from 'lucide-react'

import { getSessionUser } from '@/lib/auth'
import { isDemoMode } from '@/lib/config'
import { getStore } from '@/lib/data'
import { maxOrderFor } from '@/lib/data/rules'
import {
  FIAT,
  formatDate,
  formatPrice,
  formatUsdt,
  timeAgo,
} from '@/lib/format'
import { takerVerb } from '@/components/ads/offer-action'
import { TradePanel } from '@/components/ads/trade-panel'
import { PaymentMethodBadges, SideBadge } from '@/components/shared/badges'
import { ReviewList } from '@/components/shared/review-list'
import { Rating, Trader } from '@/components/shared/trader'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type Params = Promise<{ id: string }>

export async function generateMetadata({
  params,
}: {
  params: Params
}): Promise<Metadata> {
  const { id } = await params
  const ad = await getStore().getAd(id)
  if (!ad) return { title: 'Offer not found' }
  return {
    title: `${takerVerb(ad).label} at ${formatPrice(ad.price)} ${FIAT}`,
  }
}

export default async function AdPage({ params }: { params: Params }) {
  const { id } = await params
  const store = getStore()
  const [ad, user] = await Promise.all([store.getAd(id), getSessionUser()])
  if (!ad) notFound()

  const reviews = (await store.listReviewsFor(ad.user_id)).slice(0, 5)
  const verb = takerVerb(ad)
  const viewer = !user ? 'guest' : user.id === ad.user_id ? 'owner' : 'taker'
  const seller = ad.advertiser

  return (
    <div className="container grid gap-6 py-8">
      <div>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="-ml-3 text-muted-foreground"
        >
          <Link href={`/marketplace?side=${verb.side}`}>
            <ArrowLeft />
            Back to marketplace
          </Link>
        </Button>
      </div>

      {ad.status === 'paused' ? (
        <Alert variant="warn">
          <PauseCircle aria-hidden />
          <AlertTitle>This offer is paused</AlertTitle>
          <AlertDescription>
            Only you can see it. Resume it from your offers to list it again.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="grid gap-6">
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-4 p-5">
              <div className="grid gap-2">
                <div className="flex items-center gap-2">
                  <SideBadge side={verb.side} />
                  <span className="eyebrow">USDT/{FIAT}</span>
                </div>
                <h1 className="flex items-baseline gap-2">
                  <span className="num text-4xl font-medium tracking-tight">
                    {formatPrice(ad.price)}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {FIAT} per USDT
                  </span>
                </h1>
              </div>
              <p className="text-xs text-muted-foreground">
                Updated {timeAgo(ad.updated_at)}
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-px border-t bg-border sm:grid-cols-3">
              {[
                ['Available', `${formatUsdt(ad.amount)} USDT`],
                ['Minimum order', `${formatUsdt(ad.min_order)} USDT`],
                ['Maximum order', `${formatUsdt(maxOrderFor(ad))} USDT`],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="grid gap-1 bg-card p-5 last:col-span-2 sm:last:col-span-1"
                >
                  <dt className="eyebrow">{label}</dt>
                  <dd className="num text-lg">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="grid gap-5 border-t p-5">
              <div className="grid gap-2">
                <h2 className="text-sm font-medium">Payment methods</h2>
                <PaymentMethodBadges methods={ad.payment_methods} />
              </div>
              <div className="grid gap-2">
                <h2 className="text-sm font-medium">Advertiser&apos;s terms</h2>
                <p className="whitespace-pre-line text-sm text-muted-foreground">
                  {ad.terms ?? 'No additional terms.'}
                </p>
              </div>
            </div>
          </Card>

          <section className="grid gap-3" aria-labelledby="reviews-heading">
            <div className="flex items-center justify-between gap-4">
              <h2 id="reviews-heading" className="text-lg font-semibold">
                Recent reviews of {seller.username}
              </h2>
              <Button asChild variant="link" size="sm">
                <Link href={`/traders/${seller.id}`}>View profile</Link>
              </Button>
            </div>
            <ReviewList reviews={reviews} />
          </section>
        </div>

        <aside className="grid gap-6 lg:sticky lg:top-20">
          <TradePanel ad={ad} viewer={viewer} isDemo={isDemoMode} />
          <Card>
            <CardHeader>
              <CardTitle>Advertiser</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <Trader profile={seller} />
              {seller.bio ? (
                <p className="text-sm text-muted-foreground">{seller.bio}</p>
              ) : null}
              <dl className="grid grid-cols-2 gap-3 border-t pt-4 text-sm">
                <div className="grid gap-0.5">
                  <dt className="text-xs text-muted-foreground">Rating</dt>
                  <dd>
                    <Rating
                      value={seller.rating}
                      count={seller.review_count}
                      className="text-sm"
                    />
                  </dd>
                </div>
                <div className="grid gap-0.5">
                  <dt className="text-xs text-muted-foreground">
                    Completed trades
                  </dt>
                  <dd className="num">{seller.completed_trades}</dd>
                </div>
                <div className="grid gap-0.5">
                  <dt className="text-xs text-muted-foreground">Location</dt>
                  <dd>{seller.city ?? 'Not set'}</dd>
                </div>
                <div className="grid gap-0.5">
                  <dt className="text-xs text-muted-foreground">
                    Member since
                  </dt>
                  <dd>{formatDate(seller.created_at)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
