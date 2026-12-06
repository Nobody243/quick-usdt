'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Loader2, Pause, Pencil, Play, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { deleteAd, setAdStatus } from '@/lib/actions/ads'
import type { Ad } from '@/lib/data/types'
import { FIAT, formatPrice, formatUsdt, timeAgo } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
import { PaymentMethodBadges } from '@/components/shared/badges'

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
    <div className="flex flex-wrap gap-2">
      <Button
        variant={paused ? 'default' : 'outline'}
        size="sm"
        disabled={pending}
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
        {paused ? 'Resume' : 'Pause'}
      </Button>
      <Button asChild variant="outline" size="sm">
        <Link href={`/seller/ads/${ad.id}/edit`}>
          <Pencil />
          Edit
        </Link>
      </Button>
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-sell"
          >
            <Trash2 />
            Delete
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

function OfferCard({ ad }: { ad: Ad }) {
  const paused = ad.status === 'paused'
  const selling = ad.type === 'sell'
  return (
    <li
      className={cn(
        'grid gap-6 rounded-3xl border bg-card p-6 sm:p-7',
        paused && 'border-dashed bg-transparent'
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2.5 font-medium">
          <span
            aria-hidden
            className={cn(
              'size-2 rounded-full',
              selling ? 'bg-sell' : 'bg-buy'
            )}
          />
          You {selling ? 'sell' : 'buy'} USDT
        </p>
        <Badge variant={paused ? 'outline' : 'buy'}>
          {paused ? 'Paused' : 'Live in the marketplace'}
        </Badge>
      </div>

      <div className="grid gap-1">
        <p className="eyebrow">Your price</p>
        <p className="flex items-baseline gap-2">
          <span
            className={cn(
              'num text-4xl font-medium tracking-tight',
              paused && 'text-muted-foreground'
            )}
          >
            {formatPrice(ad.price)}
          </span>
          <span className="text-sm text-muted-foreground">{FIAT} per USDT</span>
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-y py-5">
        <div className="grid gap-1">
          <dt className="eyebrow">Left to trade</dt>
          <dd className="num font-medium">{formatUsdt(ad.amount)} USDT</dd>
        </div>
        <div className="grid gap-1">
          <dt className="eyebrow">One order</dt>
          <dd className="num font-medium">
            {formatUsdt(ad.min_order)} – {formatUsdt(ad.max_order)} USDT
          </dd>
        </div>
        <div className="col-span-2 grid gap-2">
          <dt className="eyebrow">{selling ? 'You accept' : 'You pay by'}</dt>
          <dd>
            <PaymentMethodBadges methods={ad.payment_methods} />
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <RowActions ad={ad} />
        <Link
          href={`/ads/${ad.id}`}
          className="rounded-sm text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {paused ? 'Preview' : 'See it as a buyer does'}
        </Link>
      </div>
      <p suppressHydrationWarning className="text-xs text-muted-foreground">
        {paused
          ? 'Hidden from the marketplace until you resume it.'
          : 'Anyone can open a trade against this offer.'}{' '}
        Updated {timeAgo(ad.updated_at)}.
      </p>
    </li>
  )
}

function Group({
  title,
  hint,
  ads,
}: {
  title: string
  hint: string
  ads: Ad[]
}) {
  if (ads.length === 0) return null
  return (
    <section className="grid gap-4">
      <div className="grid gap-1">
        <h2 className="flex items-baseline gap-2.5 text-xl font-semibold tracking-tight">
          {title}
          <span className="num text-sm font-normal text-muted-foreground">
            {ads.length}
          </span>
        </h2>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {ads.map((ad) => (
          <OfferCard key={ad.id} ad={ad} />
        ))}
      </ul>
    </section>
  )
}

/** The seller's own offers as cards, live ones first, then paused ones. */
export function MyAdsTable({ ads }: { ads: Ad[] }) {
  return (
    <div className="grid gap-12">
      <Group
        title="Live"
        hint="Buyers and sellers can see these and open trades against them."
        ads={ads.filter((ad) => ad.status === 'active')}
      />
      <Group
        title="Paused"
        hint="Hidden from the marketplace. Resume one to list it again."
        ads={ads.filter((ad) => ad.status === 'paused')}
      />
    </div>
  )
}
