import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeftRight, ArrowRight, Plus } from 'lucide-react'

import { requireUser } from '@/lib/auth'
import { getStore } from '@/lib/data'
import { availableActions } from '@/lib/data/rules'
import { FIAT, formatCompact, formatFiat } from '@/lib/format'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { Stat } from '@/components/shared/stat'
import { TradeList } from '@/components/trades/trade-list'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export const metadata: Metadata = { title: 'Dashboard' }

const KYC_LABEL = {
  none: { label: 'Not verified', variant: 'outline' },
  pending: { label: 'Verification pending', variant: 'warn' },
  approved: { label: 'Verified seller', variant: 'accent' },
  rejected: { label: 'Verification rejected', variant: 'sell' },
} as const

export default async function DashboardPage() {
  const user = await requireUser('/dashboard')
  const store = getStore()
  const isSeller = user.role === 'seller'

  const [trades, myAds] = await Promise.all([
    store.listMyTrades(),
    isSeller ? store.listMyAds() : Promise.resolve([]),
  ])

  const open = trades.filter(
    (t) => t.status === 'pending' || t.status === 'paid'
  )
  const needsAction = open.filter((t) =>
    availableActions(t, user.id).some((action) => action !== 'cancel')
  )
  const completed = trades.filter((t) => t.status === 'released')
  const volume = completed.reduce((sum, t) => sum + t.amount * t.price, 0)
  const activeAds = myAds.filter((ad) => ad.status === 'active')
  const kyc = KYC_LABEL[user.kyc_status]

  return (
    <div className="container grid gap-8 py-10">
      <PageHeader
        eyebrow="Dashboard"
        title={`Welcome back, ${user.full_name ?? user.username}`}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span className="capitalize">{user.role} account</span>
            <Badge variant={kyc.variant}>{kyc.label}</Badge>
          </span>
        }
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/marketplace">Browse offers</Link>
            </Button>
            {isSeller ? (
              <Button asChild>
                <Link href="/seller/ads/new">
                  <Plus />
                  New offer
                </Link>
              </Button>
            ) : null}
          </>
        }
      />

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border lg:grid-cols-4">
        <Stat
          className="bg-card p-5"
          label="Open trades"
          value={open.length}
          hint={
            needsAction.length > 0
              ? `${needsAction.length} waiting on you`
              : 'Nothing waiting on you'
          }
        />
        <Stat
          className="bg-card p-5"
          label="Completed"
          value={completed.length}
          hint="In your recent history"
        />
        <Stat
          className="bg-card p-5"
          label="Volume"
          value={formatCompact(volume)}
          unit={FIAT}
          hint={`${formatFiat(volume)} ${FIAT} settled`}
        />
        {isSeller ? (
          <Stat
            className="bg-card p-5"
            label="Active offers"
            value={activeAds.length}
            hint={`${myAds.length - activeAds.length} paused`}
          />
        ) : (
          <Stat
            className="bg-card p-5"
            label="Rating"
            value={user.rating ? user.rating.toFixed(1) : '–'}
            unit="/ 5"
            hint={`${user.review_count} reviews`}
          />
        )}
      </dl>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <section className="grid gap-3" aria-labelledby="recent-trades">
          <div className="flex items-center justify-between gap-4">
            <h2 id="recent-trades" className="text-lg font-semibold">
              Recent trades
            </h2>
            {trades.length > 0 ? (
              <Button asChild variant="link" size="sm">
                <Link href="/trades">
                  All trades
                  <ArrowRight />
                </Link>
              </Button>
            ) : null}
          </div>
          {trades.length > 0 ? (
            <TradeList trades={trades.slice(0, 5)} userId={user.id} />
          ) : (
            <EmptyState
              icon={ArrowLeftRight}
              title="No trades yet"
              description="Open your first trade from any offer in the marketplace."
              action={
                <Button asChild>
                  <Link href="/marketplace">Browse offers</Link>
                </Button>
              }
            />
          )}
        </section>

        <aside className="grid gap-4">
          {isSeller ? (
            <Card>
              <CardHeader>
                <CardTitle>Your offers</CardTitle>
                <CardDescription>
                  {activeAds.length} active, {myAds.length - activeAds.length}{' '}
                  paused
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2">
                <Button asChild variant="secondary">
                  <Link href="/seller/ads">Manage offers</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Want to post offers?</CardTitle>
                <CardDescription>
                  Sellers set their own price and limits. Posting requires
                  identity verification.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="secondary" className="w-full">
                  <Link href="/kyc">
                    {user.kyc_status === 'pending'
                      ? 'Check verification status'
                      : 'Become a seller'}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}
          <Card>
            <CardHeader>
              <CardTitle>Public profile</CardTitle>
              <CardDescription>
                What other traders see before they trade with you.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
              <Button asChild variant="outline">
                <Link href={`/traders/${user.id}`}>View profile</Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href="/profile">Edit profile</Link>
              </Button>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
