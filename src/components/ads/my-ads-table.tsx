'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Loader2, Pause, Pencil, Play, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { deleteAd, setAdStatus } from '@/lib/actions/ads'
import type { Ad } from '@/lib/data/types'
import { FIAT, formatPrice, formatUsdt, timeAgo } from '@/lib/format'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PaymentMethodBadges, SideBadge } from '@/components/shared/badges'

function RowActions({ ad }: { ad: Ad }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const paused = ad.status === 'paused'

  function run(
    action: () => Promise<{ ok: boolean; error?: string }>,
    success: string
  ) {
    startTransition(async () => {
      const result = await action()
      if (!result.ok) {
        toast.error(result.error ?? 'Something went wrong.')
        return
      }
      toast.success(success)
      setConfirmOpen(false)
      router.refresh()
    })
  }

  return (
    <div className="flex justify-end gap-1">
      <Button
        variant="ghost"
        size="icon"
        disabled={pending}
        aria-label={paused ? 'Resume offer' : 'Pause offer'}
        onClick={() =>
          run(
            () => setAdStatus(ad.id, paused ? 'active' : 'paused'),
            paused ? 'Offer resumed' : 'Offer paused'
          )
        }
      >
        {pending ? (
          <Loader2 className="animate-spin" />
        ) : paused ? (
          <Play />
        ) : (
          <Pause />
        )}
      </Button>
      <Button asChild variant="ghost" size="icon">
        <Link href={`/seller/ads/${ad.id}/edit`} aria-label="Edit offer">
          <Pencil />
        </Link>
      </Button>
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Delete offer">
            <Trash2 />
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this offer?</DialogTitle>
            <DialogDescription>
              The offer will be removed from the marketplace. Trades already
              opened against it are not affected.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost">Keep offer</Button>
            </DialogClose>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={() => run(() => deleteAd(ad.id), 'Offer deleted')}
            >
              {pending ? <Loader2 className="animate-spin" /> : null}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export function MyAdsTable({ ads }: { ads: Ad[] }) {
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Side</TableHead>
            <TableHead className="text-right">Price ({FIAT})</TableHead>
            <TableHead className="text-right">Available</TableHead>
            <TableHead className="hidden text-right sm:table-cell">
              Limits
            </TableHead>
            <TableHead className="hidden lg:table-cell">Payment</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden md:table-cell">Updated</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ads.map((ad) => (
            <TableRow key={ad.id}>
              <TableCell>
                <SideBadge side={ad.type} />
              </TableCell>
              <TableCell className="num text-right font-medium">
                <Link
                  href={`/ads/${ad.id}`}
                  className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {formatPrice(ad.price)}
                </Link>
              </TableCell>
              <TableCell className="num text-right">
                {formatUsdt(ad.amount)}
              </TableCell>
              <TableCell className="num hidden whitespace-nowrap text-right text-muted-foreground sm:table-cell">
                {formatUsdt(ad.min_order)} – {formatUsdt(ad.max_order)}
              </TableCell>
              <TableCell className="hidden lg:table-cell">
                <PaymentMethodBadges methods={ad.payment_methods} max={2} />
              </TableCell>
              <TableCell>
                <Badge variant={ad.status === 'active' ? 'buy' : 'outline'}>
                  {ad.status === 'active' ? 'Active' : 'Paused'}
                </Badge>
              </TableCell>
              <TableCell
                suppressHydrationWarning
                className="hidden whitespace-nowrap text-muted-foreground md:table-cell"
              >
                {timeAgo(ad.updated_at)}
              </TableCell>
              <TableCell>
                <RowActions ad={ad} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}
