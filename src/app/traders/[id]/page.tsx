import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BadgeCheck, Store } from 'lucide-react'

import { getStore } from '@/lib/data'
import { formatDate, initials } from '@/lib/format'
import { OffersList } from '@/components/ads/offers-table'
import { EmptyState } from '@/components/shared/empty-state'
import { ReviewList } from '@/components/shared/review-list'
import { Stat } from '@/components/shared/stat'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

type Params = Promise<{ id: string }>

export async function generateMetadata({
  params,
}: {
  params: Params
}): Promise<Metadata> {
  const { id } = await params
  const profile = await getStore().getProfile(id)
  return { title: profile ? profile.username : 'Trader not found' }
}

export default async function TraderPage({ params }: { params: Params }) {
  const { id } = await params
  const store = getStore()
  const profile = await store.getProfile(id)
  if (!profile) notFound()

  const [ads, reviews] = await Promise.all([
    store.listAdsByUser(profile.id),
    store.listReviewsFor(profile.id),
  ])

  return (
    <div className="container grid gap-6 py-10">
      <Card>
        <div className="flex flex-wrap items-center gap-4 p-5">
          <Avatar className="size-14">
            <AvatarFallback className="text-base">
              {initials(profile.username)}
            </AvatarFallback>
          </Avatar>
          <div className="grid gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">
                {profile.username}
              </h1>
              {profile.kyc_status === 'approved' ? (
                <Badge variant="accent">
                  <BadgeCheck aria-hidden />
                  Verified seller
                </Badge>
              ) : null}
            </div>
            <p className="text-sm text-muted-foreground">
              {[profile.full_name, profile.city].filter(Boolean).join(' · ') ||
                'Trader'}
            </p>
          </div>
        </div>
        {profile.bio ? (
          <p className="border-t px-5 py-4 text-sm text-muted-foreground">
            {profile.bio}
          </p>
        ) : null}
        <dl className="grid grid-cols-2 gap-px border-t bg-border lg:grid-cols-4">
          <Stat
            className="bg-card p-5"
            label="Rating"
            value={profile.rating ? profile.rating.toFixed(1) : '–'}
            unit="/ 5"
          />
          <Stat
            className="bg-card p-5"
            label="Reviews"
            value={profile.review_count}
          />
          <Stat
            className="bg-card p-5"
            label="Completed trades"
            value={profile.completed_trades}
          />
          <Stat
            className="bg-card p-5"
            label="Member since"
            value={
              <span className="text-lg">{formatDate(profile.created_at)}</span>
            }
          />
        </dl>
      </Card>

      <Tabs defaultValue="offers">
        <TabsList>
          <TabsTrigger value="offers">
            Offers{' '}
            <span className="num text-xs text-muted-foreground">
              {ads.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="reviews">
            Reviews{' '}
            <span className="num text-xs text-muted-foreground">
              {reviews.length}
            </span>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="offers">
          {ads.length > 0 ? (
            <OffersList ads={ads} />
          ) : (
            <EmptyState
              icon={Store}
              title="No active offers"
              description="This trader has nothing listed at the moment."
            />
          )}
        </TabsContent>
        <TabsContent value="reviews">
          <ReviewList reviews={reviews} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
