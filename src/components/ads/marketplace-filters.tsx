'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'

import { PAYMENT_METHODS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export interface MarketplaceQuery {
  side: 'buy' | 'sell'
  method: string
  amount: string
  sort: string
}

const SORTS = [
  { value: 'best_price', label: 'Best price' },
  { value: 'rating', label: 'Top rated' },
  { value: 'amount', label: 'Largest amount' },
  { value: 'newest', label: 'Newest' },
]

const DEFAULTS: MarketplaceQuery = {
  side: 'buy',
  method: 'all',
  amount: '',
  sort: 'best_price',
}

function toQueryString(query: MarketplaceQuery) {
  const params = new URLSearchParams()
  for (const key of Object.keys(DEFAULTS) as (keyof MarketplaceQuery)[]) {
    if (query[key] && query[key] !== DEFAULTS[key]) params.set(key, query[key])
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

/** Filter bar. State lives in the URL so results are shareable. */
export function MarketplaceFilters({ query }: { query: MarketplaceQuery }) {
  const router = useRouter()
  const pathname = usePathname()
  const [pending, startTransition] = useTransition()
  const [amount, setAmount] = useState(query.amount)
  const debounce = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(debounce.current), [])

  function update(patch: Partial<MarketplaceQuery>) {
    startTransition(() => {
      router.replace(
        `${pathname}${toQueryString({ ...query, amount, ...patch })}`,
        {
          scroll: false,
        }
      )
    })
  }

  function onAmountChange(value: string) {
    const cleaned = value.replace(/[^0-9.]/g, '').slice(0, 10)
    setAmount(cleaned)
    clearTimeout(debounce.current)
    debounce.current = setTimeout(() => update({ amount: cleaned }), 350)
  }

  const isFiltered = toQueryString({ ...query, side: DEFAULTS.side }) !== ''

  return (
    <div className="grid gap-4 rounded-lg border bg-card p-4 lg:grid-cols-[auto_1fr] lg:items-end lg:gap-6">
      <div className="grid gap-2">
        <span className="text-sm font-medium" id="side-label">
          I want to
        </span>
        <div
          role="group"
          aria-labelledby="side-label"
          className="grid h-9 grid-cols-2 rounded-md border bg-muted p-0.5"
        >
          {(['buy', 'sell'] as const).map((side) => (
            <button
              key={side}
              type="button"
              aria-pressed={query.side === side}
              onClick={() => update({ side })}
              className={cn(
                'rounded-[4px] px-5 text-sm font-medium capitalize text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                query.side === side &&
                  (side === 'buy'
                    ? 'bg-buy text-background'
                    : 'bg-sell text-background')
              )}
            >
              {side}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 lg:max-w-3xl lg:justify-self-end">
        <div className="grid gap-2">
          <Label htmlFor="filter-amount">Amount (USDT)</Label>
          <Input
            id="filter-amount"
            inputMode="decimal"
            placeholder="Any amount"
            className="num"
            value={amount}
            onChange={(event) => onAmountChange(event.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="filter-method">Payment method</Label>
          <Select
            value={query.method}
            onValueChange={(method) => update({ method })}
          >
            <SelectTrigger id="filter-method">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All methods</SelectItem>
              {PAYMENT_METHODS.map((method) => (
                <SelectItem key={method.id} value={method.id}>
                  {method.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="filter-sort">Sort by</Label>
          <Select value={query.sort} onValueChange={(sort) => update({ sort })}>
            <SelectTrigger id="filter-sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORTS.map((sort) => (
                <SelectItem key={sort.value} value={sort.value}>
                  {sort.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {pending || isFiltered ? (
        <div className="flex min-h-5 items-center gap-3 text-xs text-muted-foreground lg:col-span-2">
          {pending ? (
            <span className="flex items-center gap-1.5" role="status">
              <Loader2 aria-hidden className="size-3 animate-spin" />
              Updating offers
            </span>
          ) : null}
          {isFiltered ? (
            <Button
              asChild
              variant="link"
              size="sm"
              className="h-auto p-0 text-xs"
            >
              <Link
                href={`${pathname}${toQueryString({ ...DEFAULTS, side: query.side })}`}
                onClick={() => setAmount('')}
                scroll={false}
              >
                Clear filters
              </Link>
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
