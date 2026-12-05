import { z } from 'zod'

import { PAYMENT_METHOD_IDS } from '@/lib/constants'

/** Schemas shared by client forms and server actions. */

const amount = (label: string, max: number) =>
  z
    .number({ error: `${label} must be a number` })
    .positive(`${label} must be greater than zero`)
    .max(max, `${label} is too large`)
    .refine((v) => Math.abs(Math.round(v * 100) - v * 100) < 1e-6, {
      message: 'Use at most two decimal places',
    })

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters`)
    .transform((v) => (v === '' ? null : v))
    .nullable()

export const adSchema = z
  .object({
    type: z.enum(['buy', 'sell']),
    price: amount('Price', 100_000),
    amount: amount('Amount', 10_000_000),
    min_order: amount('Minimum order', 10_000_000),
    max_order: amount('Maximum order', 10_000_000),
    payment_methods: z
      .array(z.enum(PAYMENT_METHOD_IDS))
      .min(1, 'Choose at least one payment method'),
    terms: z.string().trim().max(500, 'Keep terms under 500 characters'),
  })
  .refine((v) => v.min_order <= v.max_order, {
    path: ['max_order'],
    message: 'Maximum order must be at least the minimum',
  })
  .refine((v) => v.max_order <= v.amount, {
    path: ['max_order'],
    message: 'Maximum order cannot exceed the total amount',
  })

export type AdFormValues = z.infer<typeof adSchema>

export const openTradeSchema = z.object({
  adId: z.string().min(1).max(64),
  amount: amount('Amount', 10_000_000),
  paymentMethod: z.enum(PAYMENT_METHOD_IDS),
})

export const tradeActionSchema = z.object({
  id: z.string().min(1).max(64),
  action: z.enum(['mark_paid', 'release', 'cancel']),
})

export const reviewSchema = z.object({
  tradeId: z.string().min(1).max(64),
  rating: z.number().int().min(1, 'Choose a rating').max(5),
  comment: optionalText(500),
})

export const profileSchema = z.object({
  full_name: optionalText(80),
  bio: optionalText(280),
  city: optionalText(60),
})

export type ProfileFormValues = z.input<typeof profileSchema>

export const kycSchema = z.object({
  full_name: z.string().trim().min(2, 'Enter your full legal name').max(80),
  id_number: z.string().trim().min(5, 'Enter your ID number').max(32),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{7,20}$/, 'Enter a valid phone number'),
  address: z.string().trim().min(5, 'Enter your address').max(200),
  city: z.string().trim().min(2, 'Enter your city').max(60),
  country: z.string().trim().min(2, 'Enter your country').max(60),
})

export type KycFormValues = z.infer<typeof kycSchema>

export const signInSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password').max(200),
})

export type SignInValues = z.infer<typeof signInSchema>

export const signUpSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9_]{3,24}$/,
      'Use 3 to 24 lowercase letters, numbers or underscores'
    ),
  email: z.email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Use at least 8 characters')
    .max(200, 'Password is too long'),
})

export type SignUpValues = z.infer<typeof signUpSchema>

/** Only allow same-site relative redirect targets. */
export function safeRedirectPath(value: unknown, fallback = '/dashboard') {
  if (typeof value !== 'string') return fallback
  if (
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\')
  ) {
    return fallback
  }
  return value
}
