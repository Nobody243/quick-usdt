'use client'

import { useMemo, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'

import { openTrade } from '@/lib/actions/trades'
import { paymentMethodLabel, type PaymentMethodId } from '@/lib/constants'
import { maxOrderFor } from '@/lib/data/rules'
import type { Ad } from '@/lib/data/types'
import { FIAT, formatFiat, formatPrice, formatUsdt } from '@/lib/format'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { takerVerb } from './offer-action'

interface TradePanelProps {
  ad: Ad
  viewer: 'guest' | 'owner' | 'taker'
  isDemo: boolean
}

export function TradePanel({ ad, viewer, isDemo }: TradePanelProps) {
  const router = useRouter()
  const verb = takerVerb(ad)
  const max = maxOrderFor(ad)
  const soldOut = max < ad.min_order || ad.status !== 'active'

  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<PaymentMethodId>(ad.payment_methods[0])
  const [touched, setTouched] = useState(false)
  const [pending, startTransition] = useTransition()

  const value = Number(amount)
  const error = useMemo(() => {
    if (amount === '' || Number.isNaN(value)) return 'Enter an amount in USDT.'
    if (value < ad.min_order)
      return `Minimum order is ${formatUsdt(ad.min_order)} USDT.`
    if (value > max) return `Maximum order is ${formatUsdt(max)} USDT.`
    return null
  }, [amount, value, ad.min_order, max])

  const total = error ? 0 : value * ad.price

  function submit(event: React.FormEvent) {
    event.preventDefault()
    setTouched(true)
    if (error) return
    startTransition(async () => {
      const result = await openTrade({
        adId: ad.id,
        amount: value,
        paymentMethod: method,
      })
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success(isDemo ? 'Demo trade opened' : 'Trade opened')
      router.push(`/trades/${result.data.id}`)
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{verb.label}</CardTitle>
        <CardDescription>
          At{' '}
          <span className="num text-foreground">{formatPrice(ad.price)}</span>{' '}
          {FIAT} per USDT
        </CardDescription>
      </CardHeader>
      <CardContent>
        {viewer === 'owner' ? (
          <div className="grid gap-3">
            <Alert>
              <AlertDescription className="col-span-2">
                This is your own offer. Other traders see a trade form here.
              </AlertDescription>
            </Alert>
            <Button asChild variant="secondary">
              <Link href={`/seller/ads/${ad.id}/edit`}>Edit offer</Link>
            </Button>
          </div>
        ) : soldOut ? (
          <Alert variant="warn">
            <AlertDescription className="col-span-2">
              This offer has no remaining capacity right now.
            </AlertDescription>
          </Alert>
        ) : (
          <form onSubmit={submit} className="grid gap-4" noValidate>
            <div className="grid gap-2">
              <div className="flex items-baseline justify-between">
                <Label htmlFor="trade-amount">
                  {verb.side === 'buy' ? 'I want to buy' : 'I want to sell'}
                </Label>
                <button
                  type="button"
                  onClick={() => setAmount(String(max))}
                  className="rounded-sm text-xs font-medium text-primary-ink underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Max {formatUsdt(max)}
                </button>
              </div>
              <div className="relative">
                <Input
                  id="trade-amount"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder={`${formatUsdt(ad.min_order)} – ${formatUsdt(max)}`}
                  className="num h-11 pr-16 text-base"
                  value={amount}
                  onChange={(e) =>
                    setAmount(
                      e.target.value.replace(/[^0-9.]/g, '').slice(0, 12)
                    )
                  }
                  onBlur={() => setTouched(true)}
                  aria-invalid={touched && !!error}
                  aria-describedby="trade-amount-help"
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-mono text-xs text-muted-foreground">
                  USDT
                </span>
              </div>
              <p
                id="trade-amount-help"
                role={touched && error ? 'alert' : undefined}
                className={
                  touched && error
                    ? 'text-xs font-medium text-destructive'
                    : 'text-xs text-muted-foreground'
                }
              >
                {touched && error
                  ? error
                  : `Limits ${formatUsdt(ad.min_order)} – ${formatUsdt(max)} USDT`}
              </p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="trade-method">Payment method</Label>
              <Select
                value={method}
                onValueChange={(v) => setMethod(v as PaymentMethodId)}
              >
                <SelectTrigger id="trade-method">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ad.payment_methods.map((id) => (
                    <SelectItem key={id} value={id}>
                      {paymentMethodLabel(id)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <dl className="flex items-baseline justify-between gap-4">
              <dt className="text-sm text-muted-foreground">
                {verb.side === 'buy' ? 'You pay' : 'You receive'}
              </dt>
              <dd aria-live="polite">
                <span className="num text-xl font-medium">
                  {formatFiat(total)}
                </span>{' '}
                <span className="text-xs text-muted-foreground">{FIAT}</span>
              </dd>
            </dl>

            {viewer === 'guest' ? (
              <Button asChild size="lg" variant={verb.variant}>
                <Link
                  href={`/auth/sign-in?next=${encodeURIComponent(`/ads/${ad.id}`)}`}
                >
                  {isDemo ? 'Enter the demo to trade' : 'Sign in to trade'}
                </Link>
              </Button>
            ) : (
              <Button
                type="submit"
                size="lg"
                variant={verb.variant}
                disabled={pending}
              >
                {pending ? <Loader2 className="animate-spin" /> : null}
                {verb.label}
              </Button>
            )}

            <p className="text-xs text-muted-foreground">
              {isDemo
                ? 'Demo: this opens a simulated trade. No money or crypto moves.'
                : 'Opening a trade reserves this amount on the offer. Settlement is simulated in this project.'}
            </p>
          </form>
        )}
      </CardContent>
    </Card>
  )
}
