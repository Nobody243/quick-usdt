import Link from 'next/link'

import { maxOrderFor } from '@/lib/data/rules'
import type { AdWithAdvertiser } from '@/lib/data/types'
import { FIAT, formatPrice, formatUsdt } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PaymentMethodBadges } from '@/components/shared/badges'
import { Trader } from '@/components/shared/trader'
import { takerVerb } from './offer-action'
import { OfferCard } from './offer-card'

/**
 * Offers as a dense table on wide screens and as stacked cards on small ones.
 */
export function OffersList({ ads }: { ads: AdWithAdvertiser[] }) {
  return (
    <>
      <Card className="hidden overflow-hidden md:block">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Advertiser</TableHead>
              <TableHead className="text-right">Price ({FIAT})</TableHead>
              <TableHead className="text-right">Available</TableHead>
              <TableHead className="text-right">Limits (USDT)</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>
                <span className="sr-only">Action</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ads.map((ad) => {
              const verb = takerVerb(ad)
              return (
                <TableRow key={ad.id}>
                  <TableCell className="max-w-[16rem]">
                    <Trader profile={ad.advertiser} />
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="num text-base font-medium">
                      {formatPrice(ad.price)}
                    </span>
                  </TableCell>
                  <TableCell className="num text-right">
                    {formatUsdt(ad.amount)}
                  </TableCell>
                  <TableCell className="num whitespace-nowrap text-right text-muted-foreground">
                    {formatUsdt(ad.min_order)} – {formatUsdt(maxOrderFor(ad))}
                  </TableCell>
                  <TableCell>
                    <PaymentMethodBadges methods={ad.payment_methods} max={2} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild size="sm" variant={verb.variant}>
                      <Link href={`/ads/${ad.id}`}>
                        {verb.side === 'buy' ? 'Buy' : 'Sell'}
                        <span className="sr-only">
                          {' '}
                          USDT with {ad.advertiser.username} at{' '}
                          {formatPrice(ad.price)} {FIAT}
                        </span>
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </Card>

      <ul className="grid gap-3 sm:grid-cols-2 md:hidden">
        {ads.map((ad) => (
          <li key={ad.id}>
            <OfferCard ad={ad} className="h-full" />
          </li>
        ))}
      </ul>
    </>
  )
}
