import { cn } from '@/lib/utils'

interface StatProps {
  label: string
  value: React.ReactNode
  unit?: string
  hint?: React.ReactNode
  tone?: 'default' | 'buy' | 'sell'
  className?: string
}

/** A labelled figure. Values render in the tabular monospace face. */
export function Stat({
  label,
  value,
  unit,
  hint,
  tone = 'default',
  className,
}: StatProps) {
  return (
    <div className={cn('grid gap-1', className)}>
      <dt className="eyebrow">{label}</dt>
      <dd className="flex flex-wrap items-baseline gap-x-1.5">
        <span
          className={cn(
            'num text-xl font-medium sm:text-2xl',
            tone === 'buy' && 'text-buy',
            tone === 'sell' && 'text-sell'
          )}
        >
          {value}
        </span>
        {unit ? (
          <span className="text-xs text-muted-foreground">{unit}</span>
        ) : null}
      </dd>
      {hint ? <dd className="text-xs text-muted-foreground">{hint}</dd> : null}
    </div>
  )
}
