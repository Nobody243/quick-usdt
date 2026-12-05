'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm, type Control } from 'react-hook-form'
import { toast } from 'sonner'

import { createAd, updateAd } from '@/lib/actions/ads'
import { PAYMENT_METHODS } from '@/lib/constants'
import type { Ad } from '@/lib/data/types'
import { FIAT, formatFiat, formatPrice, formatUsdt } from '@/lib/format'
import { cn } from '@/lib/utils'
import { adSchema, type AdFormValues } from '@/lib/validation'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'

type NumericField = 'price' | 'amount' | 'min_order' | 'max_order'

function NumberField({
  control,
  name,
  label,
  unit,
}: {
  control: Control<AdFormValues>
  name: NumericField
  label: string
  unit: string
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <div className="relative">
            <FormControl>
              <Input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                className="num pr-14"
                name={field.name}
                ref={field.ref}
                onBlur={field.onBlur}
                value={Number.isNaN(field.value) ? '' : field.value}
                onChange={(e) => field.onChange(e.target.valueAsNumber)}
              />
            </FormControl>
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-mono text-xs text-muted-foreground">
              {unit}
            </span>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

const EMPTY: AdFormValues = {
  type: 'sell',
  price: NaN,
  amount: NaN,
  min_order: NaN,
  max_order: NaN,
  payment_methods: [],
  terms: '',
}

export function AdForm({ ad }: { ad?: Ad }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  const form = useForm<AdFormValues>({
    resolver: zodResolver(adSchema),
    mode: 'onTouched',
    defaultValues: ad
      ? {
          type: ad.type,
          price: ad.price,
          amount: ad.amount,
          min_order: ad.min_order,
          max_order: ad.max_order,
          payment_methods: ad.payment_methods,
          terms: ad.terms ?? '',
        }
      : EMPTY,
  })

  const values = form.watch()
  const showNumber = (n: number, format: (n: number) => string) =>
    Number.isFinite(n) && n > 0 ? format(n) : '–'

  function onSubmit(data: AdFormValues) {
    startTransition(async () => {
      const result = ad ? await updateAd(ad.id, data) : await createAd(data)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success(ad ? 'Offer updated' : 'Offer published')
      router.push('/seller/ads')
      router.refresh()
    })
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]"
        noValidate
      >
        <Card>
          <CardHeader>
            <CardTitle>Offer details</CardTitle>
            <CardDescription>
              Prices are in {FIAT} per USDT. Amounts and limits are in USDT.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <fieldset>
                    <legend className="mb-2 text-sm font-medium">
                      I want to
                    </legend>
                    <div className="grid grid-cols-2 gap-2 sm:max-w-sm">
                      {(['sell', 'buy'] as const).map((type) => (
                        <label
                          key={type}
                          className={cn(
                            'flex cursor-pointer items-center justify-center rounded-md border px-4 py-2.5 text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                            field.value === type
                              ? type === 'sell'
                                ? 'border-sell bg-sell/10 text-sell'
                                : 'border-buy bg-buy/10 text-buy'
                              : 'text-muted-foreground hover:bg-accent'
                          )}
                        >
                          <input
                            type="radio"
                            className="sr-only"
                            name={field.name}
                            value={type}
                            checked={field.value === type}
                            onChange={() => field.onChange(type)}
                          />
                          {type === 'sell' ? 'Sell USDT' : 'Buy USDT'}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                control={form.control}
                name="price"
                label="Price"
                unit={FIAT}
              />
              <NumberField
                control={form.control}
                name="amount"
                label="Total amount"
                unit="USDT"
              />
              <NumberField
                control={form.control}
                name="min_order"
                label="Minimum order"
                unit="USDT"
              />
              <NumberField
                control={form.control}
                name="max_order"
                label="Maximum order"
                unit="USDT"
              />
            </div>

            <FormField
              control={form.control}
              name="payment_methods"
              render={({ field }) => (
                <FormItem>
                  <fieldset>
                    <legend className="mb-2 text-sm font-medium">
                      Accepted payment methods
                    </legend>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {PAYMENT_METHODS.map((method) => {
                        const checked = field.value.includes(method.id)
                        return (
                          <label
                            key={method.id}
                            className={cn(
                              'flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                              checked
                                ? 'border-primary bg-primary/5'
                                : 'hover:bg-accent'
                            )}
                          >
                            <input
                              type="checkbox"
                              className="size-4 accent-[hsl(var(--primary))]"
                              checked={checked}
                              onBlur={field.onBlur}
                              onChange={(e) =>
                                field.onChange(
                                  e.target.checked
                                    ? [...field.value, method.id]
                                    : field.value.filter(
                                        (id) => id !== method.id
                                      )
                                )
                              }
                            />
                            {method.label}
                          </label>
                        )
                      })}
                    </div>
                  </fieldset>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="terms"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Terms (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Availability, payment instructions, anything a counterparty should know."
                      maxLength={500}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Shown on the offer page. Do not include account numbers or
                    contact details.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card className="lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <dl className="grid gap-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Side</dt>
                <dd className="font-medium capitalize">{values.type} USDT</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Price</dt>
                <dd className="num">
                  {showNumber(values.price, formatPrice)} {FIAT}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Amount</dt>
                <dd className="num">
                  {showNumber(values.amount, formatUsdt)} USDT
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Limits</dt>
                <dd className="num">
                  {showNumber(values.min_order, formatUsdt)} –{' '}
                  {showNumber(values.max_order, formatUsdt)}
                </dd>
              </div>
            </dl>
            <Separator />
            <dl className="flex justify-between gap-4 text-sm">
              <dt className="text-muted-foreground">Total value</dt>
              <dd className="num font-medium">
                {showNumber(values.price * values.amount, formatFiat)} {FIAT}
              </dd>
            </dl>
            <div className="grid gap-2">
              <Button type="submit" disabled={pending}>
                {pending ? <Loader2 className="animate-spin" /> : null}
                {ad ? 'Save changes' : 'Publish offer'}
              </Button>
              <Button asChild variant="ghost">
                <Link href="/seller/ads">Cancel</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  )
}
