import type { AdType, TradeStatus } from '@/lib/data/types'
import { paymentMethodLabel } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

export function PaymentMethodBadges({
  methods,
  max,
  className,
}: {
  methods: string[]
  max?: number
  className?: string
}) {
  const shown = max ? methods.slice(0, max) : methods
  const hidden = methods.length - shown.length
  return (
    <ul
      className={cn('flex flex-wrap gap-1', className)}
      aria-label="Payment methods"
    >
      {shown.map((method) => (
        <li key={method}>
          <Badge variant="outline">{paymentMethodLabel(method)}</Badge>
        </li>
      ))}
      {hidden > 0 ? (
        <li>
          <Badge variant="outline">
            +{hidden}
            <span className="sr-only"> more</span>
          </Badge>
        </li>
      ) : null}
    </ul>
  )
}

const STATUS: Record<
  TradeStatus,
  { label: string; variant: 'warn' | 'accent' | 'buy' | 'outline' }
> = {
  pending: { label: 'Awaiting payment', variant: 'warn' },
  paid: { label: 'Paid, awaiting release', variant: 'accent' },
  released: { label: 'Completed', variant: 'buy' },
  cancelled: { label: 'Cancelled', variant: 'outline' },
}

export function TradeStatusBadge({ status }: { status: TradeStatus }) {
  const { label, variant } = STATUS[status]
  return <Badge variant={variant}>{label}</Badge>
}

/**
 * Side badge from the viewer's point of view: taking a "sell" ad means buying.
 */
export function SideBadge({ side }: { side: AdType }) {
  return (
    <Badge
      variant={side === 'buy' ? 'buy' : 'sell'}
      className="uppercase tracking-wide"
    >
      {side}
    </Badge>
  )
}
