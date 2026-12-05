import Link from 'next/link'

import { maxOrderFor } from '@/lib/data/rules'
import type { AdWithAdvertiser } from '@/lib/data/types'
import { FIAT, formatPrice, formatUsdt } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { PaymentMethodBadges, SideBadge } from '@/components/shared/badges'
import { Trader } from '@/components/shared/trader'
import { takerVerb } from './offer-action'

export function OfferCard({
  ad,
  className,
}: {
  ad: AdWithAdvertiser
  className?: string
}) {
  const verb = takerVerb(ad)

  return (
    <Card className={cn('flex flex-col', className)}>
      <div className="flex items-start justify-between gap-3 p-4">
        <Trader profile={ad.advertiser} />
        <SideBadge side={verb.side} />
      </div>

      <div className="border-y px-4 py-3">
        <p className="eyebrow">Price</p>
        <p className="mt-1 flex items-baseline gap-1.5">
          <span className="num text-2xl font-medium">
            {formatPrice(ad.price)}
          </span>
          <span className="text-xs text-muted-foreground">{FIAT} / USDT</span>
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 px-4 py-3 text-sm">
        <div className="grid gap-0.5">
          <dt className="text-xs text-muted-foreground">Available</dt>
          <dd className="num">{formatUsdt(ad.amount)} USDT</dd>
        </div>
        <div className="grid gap-0.5">
          <dt className="text-xs text-muted-foreground">Order limits</dt>
          <dd className="num">
            {formatUsdt(ad.min_order)} – {formatUsdt(maxOrderFor(ad))}
          </dd>
        </div>
      </dl>

      <div className="mt-auto grid gap-3 px-4 pb-4">
        <PaymentMethodBadges methods={ad.payment_methods} max={3} />
        <Button asChild variant={verb.variant} className="w-full">
          <Link href={`/ads/${ad.id}`}>{verb.label}</Link>
        </Button>
      </div>
    </Card>
  )
}
