import Link from 'next/link'
import { MessageSquare } from 'lucide-react'

import type { Review } from '@/lib/data/types'
import { timeAgo } from '@/lib/format'
import { EmptyState } from './empty-state'
import { Stars } from './trader'

export function ReviewList({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No reviews yet"
        description="Reviews appear here after completed trades."
      />
    )
  }

  return (
    <ul className="divide-y rounded-lg border bg-card">
      {reviews.map((review) => (
        <li key={review.id} className="grid gap-2 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <Stars value={review.rating} />
              <Link
                href={`/traders/${review.reviewer.id}`}
                className="rounded-sm text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {review.reviewer.username}
              </Link>
            </div>
            <time
              dateTime={review.created_at}
              className="text-xs text-muted-foreground"
            >
              {timeAgo(review.created_at)}
            </time>
          </div>
          {review.comment ? (
            <p className="text-sm text-muted-foreground">{review.comment}</p>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
