import Link from 'next/link'
import { BadgeCheck, Star } from 'lucide-react'

import type { Profile } from '@/lib/data/types'
import { formatCompact, initials } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

export function Rating({
  value,
  count,
  className,
}: {
  value: number
  count?: number
  className?: string
}) {
  if (!value) {
    return (
      <span className={cn('text-xs text-muted-foreground', className)}>
        No reviews
      </span>
    )
  }
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs', className)}>
      <Star aria-hidden className="size-3 fill-primary text-primary" />
      <span className="num">{value.toFixed(1)}</span>
      <span className="sr-only">out of 5</span>
      {count !== undefined ? (
        <span className="text-muted-foreground">({count})</span>
      ) : null}
    </span>
  )
}

export function Stars({ value }: { value: number }) {
  return (
    <span
      className="inline-flex gap-0.5"
      role="img"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden
          className={cn(
            'size-3.5',
            n <= value ? 'fill-primary text-primary' : 'text-border'
          )}
        />
      ))}
    </span>
  )
}

interface TraderProps {
  profile: Profile
  /** Render the name as a link to the public profile. */
  link?: boolean
  className?: string
}

/** Avatar, handle, verification mark and headline reputation numbers. */
export function Trader({ profile, link = true, className }: TraderProps) {
  const name = (
    <span className="flex items-center gap-1 truncate text-sm font-medium">
      <span className="truncate">{profile.username}</span>
      {profile.kyc_status === 'approved' ? (
        <>
          <BadgeCheck
            aria-hidden
            className="size-3.5 shrink-0 text-primary-ink"
          />
          <span className="sr-only">Verified seller</span>
        </>
      ) : null}
    </span>
  )

  return (
    <div className={cn('flex min-w-0 items-center gap-2.5', className)}>
      <Avatar className="size-8">
        <AvatarFallback>{initials(profile.username)}</AvatarFallback>
      </Avatar>
      <div className="grid min-w-0 gap-0.5">
        {link ? (
          <Link
            href={`/traders/${profile.id}`}
            className="min-w-0 rounded-sm underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {name}
          </Link>
        ) : (
          name
        )}
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <Rating value={profile.rating} />
          <span aria-hidden>·</span>
          <span>
            <span className="num">
              {formatCompact(profile.completed_trades)}
            </span>{' '}
            trades
          </span>
        </span>
      </div>
    </div>
  )
}
