'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Star } from 'lucide-react'
import { toast } from 'sonner'

import { createReview } from '@/lib/actions/trades'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

export function ReviewForm({
  tradeId,
  counterparty,
}: {
  tradeId: string
  counterparty: string
}) {
  const router = useRouter()
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [pending, startTransition] = useTransition()

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (rating === 0) {
      toast.error('Choose a rating first.')
      return
    }
    startTransition(async () => {
      const result = await createReview({ tradeId, rating, comment })
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success('Review submitted')
      router.refresh()
    })
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">
          How was trading with {counterparty}?
        </legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              className="cursor-pointer rounded-sm p-1 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
            >
              <input
                type="radio"
                name="rating"
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
                className="sr-only"
              />
              <Star
                aria-hidden
                className={cn(
                  'size-6 transition-colors',
                  n <= rating
                    ? 'fill-primary text-primary'
                    : 'text-muted-foreground'
                )}
              />
              <span className="sr-only">
                {n} star{n > 1 ? 's' : ''}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-2">
        <Label htmlFor="review-comment">Comment (optional)</Label>
        <Textarea
          id="review-comment"
          maxLength={500}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Speed, communication, anything future counterparties should know."
        />
      </div>
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : null}
          Submit review
        </Button>
      </div>
    </form>
  )
}
