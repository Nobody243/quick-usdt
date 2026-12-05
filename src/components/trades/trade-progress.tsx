import { Check, X } from 'lucide-react'

import type { TradeStatus } from '@/lib/data/types'
import { cn } from '@/lib/utils'

const STEPS = [
  {
    title: 'Trade opened',
    detail: 'The amount is reserved on the offer.',
  },
  {
    title: 'Buyer pays',
    detail:
      'The buyer sends fiat using the agreed method and marks it as paid.',
  },
  {
    title: 'Seller releases',
    detail: 'The seller confirms receipt and releases the USDT.',
  },
]

const COMPLETED: Record<TradeStatus, number> = {
  pending: 1,
  paid: 2,
  released: 3,
  cancelled: 1,
}

export function TradeProgress({ status }: { status: TradeStatus }) {
  const done = COMPLETED[status]
  const cancelled = status === 'cancelled'

  return (
    <ol className="grid">
      {STEPS.map((step, index) => {
        const isDone = index < done
        const isCurrent = index === done && !cancelled
        const isLast = index === STEPS.length - 1
        return (
          <li key={step.title} className="grid grid-cols-[auto_1fr] gap-x-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  'grid size-6 place-items-center rounded-full border font-mono text-xs',
                  isDone && 'border-buy bg-buy text-background',
                  isCurrent && 'border-primary text-primary-ink',
                  !isDone && !isCurrent && 'text-muted-foreground'
                )}
              >
                {isDone ? (
                  <Check aria-hidden className="size-3.5" />
                ) : (
                  index + 1
                )}
              </span>
              {!isLast ? (
                <span
                  aria-hidden
                  className={cn(
                    'my-1 w-px flex-1 bg-border',
                    index < done - 1 && 'bg-buy'
                  )}
                />
              ) : null}
            </div>
            <div className={cn('grid gap-0.5', !isLast && 'pb-5')}>
              <p
                className={cn(
                  'text-sm font-medium leading-6',
                  !isDone && !isCurrent && 'text-muted-foreground'
                )}
              >
                {step.title}
                <span className="sr-only">
                  {isDone ? ' (done)' : isCurrent ? ' (current step)' : ''}
                </span>
              </p>
              <p className="text-xs text-muted-foreground">{step.detail}</p>
            </div>
          </li>
        )
      })}
      {cancelled ? (
        <li className="mt-4 grid grid-cols-[auto_1fr] gap-x-3">
          <span className="grid size-6 place-items-center rounded-full border border-sell text-sell">
            <X aria-hidden className="size-3.5" />
          </span>
          <p className="text-sm font-medium leading-6">Trade cancelled</p>
        </li>
      ) : null}
    </ol>
  )
}
