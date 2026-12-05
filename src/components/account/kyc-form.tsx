'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { submitKyc } from '@/lib/actions/account'
import { kycSchema, type KycFormValues } from '@/lib/validation'
import { Button } from '@/components/ui/button'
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

const FIELDS: {
  name: keyof KycFormValues
  label: string
  autoComplete: string
  description?: string
  wide?: boolean
}[] = [
  { name: 'full_name', label: 'Full legal name', autoComplete: 'name' },
  {
    name: 'id_number',
    label: 'National ID number',
    autoComplete: 'off',
    description: 'Visible only to you and the reviewing admin.',
  },
  { name: 'phone', label: 'Phone number', autoComplete: 'tel' },
  { name: 'country', label: 'Country', autoComplete: 'country-name' },
  {
    name: 'address',
    label: 'Address',
    autoComplete: 'street-address',
    wide: true,
  },
  { name: 'city', label: 'City', autoComplete: 'address-level2' },
]

/**
 * Seller verification form. With `preview` set (demo mode) every control is
 * disabled and nothing can be typed or submitted.
 */
export function KycForm({ preview = false }: { preview?: boolean }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const form = useForm<KycFormValues>({
    resolver: zodResolver(kycSchema),
    defaultValues: {
      full_name: '',
      id_number: '',
      phone: '',
      address: '',
      city: '',
      country: '',
    },
  })

  function onSubmit(values: KycFormValues) {
    if (preview) return
    startTransition(async () => {
      const result = await submitKyc(values)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success('Verification submitted')
      router.refresh()
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <fieldset disabled={preview} className="grid gap-4 sm:grid-cols-2">
          <legend className="sr-only">Identity details</legend>
          {FIELDS.map(({ name, label, autoComplete, description, wide }) => (
            <FormField
              key={name}
              control={form.control}
              name={name}
              render={({ field }) => (
                <FormItem className={wide ? 'sm:col-span-2' : undefined}>
                  <FormLabel>{label}</FormLabel>
                  <FormControl>
                    <Input
                      autoComplete={preview ? 'off' : autoComplete}
                      placeholder={preview ? 'Disabled in demo' : undefined}
                      {...field}
                    />
                  </FormControl>
                  {description ? (
                    <FormDescription>{description}</FormDescription>
                  ) : null}
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
          <div className="sm:col-span-2">
            <Button type="submit" disabled={preview || pending}>
              {pending ? <Loader2 className="animate-spin" /> : null}
              {preview ? 'Submission disabled in demo' : 'Submit for review'}
            </Button>
          </div>
        </fieldset>
      </form>
    </Form>
  )
}
