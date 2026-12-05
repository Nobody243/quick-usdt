import 'server-only'

import { cookies } from 'next/headers'
import { z } from 'zod'

import { PAYMENT_METHOD_IDS } from '@/lib/constants'
import type { Ad, Trade } from '../types'
import type { DemoPersona, SeedReview } from './seed'

/**
 * Demo sessions live entirely in cookies:
 *  - DEMO_USER_COOKIE picks which sample persona is "signed in".
 *  - DEMO_STATE_COOKIES hold that visitor's own changes (trades they opened,
 *    offers they edited, ...) layered over the shared seed data.
 * Nothing is stored server-side, so the demo behaves the same on serverless
 * hosts where instances do not share memory.
 */
export const DEMO_USER_COOKIE = 'qusdt_demo_user'
const ADS_COOKIE = 'qusdt_demo_ads'
const TRADES_COOKIE = 'qusdt_demo_trades'
const MISC_COOKIE = 'qusdt_demo_misc'

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 60 * 60 * 24 * 7,
}

const LIMITS = { ads: 4, trades: 8, reviews: 6, deleted: 20 }

// The cookies are client-controlled, so they are validated like any other
// untrusted input before being merged with seed data.
const id = z.string().min(1).max(40)
const iso = z.string().max(32)
const paymentMethod = z.enum(PAYMENT_METHOD_IDS)

const adSchema = z.object({
  id,
  user_id: id,
  type: z.enum(['buy', 'sell']),
  price: z.number().positive().max(1_000_000),
  amount: z.number().nonnegative().max(10_000_000),
  min_order: z.number().positive(),
  max_order: z.number().positive(),
  payment_methods: z.array(paymentMethod).min(1).max(PAYMENT_METHOD_IDS.length),
  terms: z.string().max(300).nullable(),
  status: z.enum(['active', 'paused']),
  created_at: iso,
  updated_at: iso,
})

const tradeSchema = z.object({
  id,
  ad_id: id.nullable(),
  buyer_id: id,
  seller_id: id,
  amount: z.number().positive(),
  price: z.number().positive(),
  payment_method: paymentMethod,
  status: z.enum(['pending', 'paid', 'released', 'cancelled']),
  created_at: iso,
  updated_at: iso,
})

const reviewSchema = z.object({
  id,
  trade_id: id,
  reviewer_id: id,
  reviewee_id: id,
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(300).nullable(),
  created_at: iso,
})

const miscSchema = z.object({
  reviews: z.array(reviewSchema).max(LIMITS.reviews).default([]),
  deletedAds: z.array(id).max(LIMITS.deleted).default([]),
  profile: z
    .object({
      full_name: z.string().max(80).nullable(),
      bio: z.string().max(280).nullable(),
      city: z.string().max(60).nullable(),
    })
    .nullable()
    .default(null),
})

export interface DemoOverlay {
  ads: Ad[]
  trades: Trade[]
  reviews: SeedReview[]
  deletedAds: string[]
  profile: z.infer<typeof miscSchema>['profile']
}

function decode<T>(
  raw: string | undefined,
  schema: z.ZodType<T>,
  fallback: T
): T {
  if (!raw) return fallback
  try {
    const json = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'))
    const parsed = schema.safeParse(json)
    return parsed.success ? parsed.data : fallback
  } catch {
    return fallback
  }
}

function encode(value: unknown) {
  return Buffer.from(JSON.stringify(value), 'utf8').toString('base64url')
}

export async function readDemoPersona(): Promise<DemoPersona | null> {
  const value = (await cookies()).get(DEMO_USER_COOKIE)?.value
  return value === 'buyer' || value === 'seller' ? value : null
}

export async function writeDemoPersona(persona: DemoPersona) {
  ;(await cookies()).set(DEMO_USER_COOKIE, persona, COOKIE_OPTIONS)
}

export async function clearDemoSession() {
  const jar = await cookies()
  for (const name of [
    DEMO_USER_COOKIE,
    ADS_COOKIE,
    TRADES_COOKIE,
    MISC_COOKIE,
  ]) {
    jar.delete(name)
  }
}

export async function readOverlay(): Promise<DemoOverlay> {
  const jar = await cookies()
  const misc = decode(jar.get(MISC_COOKIE)?.value, miscSchema, {
    reviews: [],
    deletedAds: [],
    profile: null,
  })
  return {
    ads: decode(
      jar.get(ADS_COOKIE)?.value,
      z.array(adSchema).max(LIMITS.ads),
      []
    ),
    trades: decode(
      jar.get(TRADES_COOKIE)?.value,
      z.array(tradeSchema).max(LIMITS.trades),
      []
    ),
    ...misc,
  }
}

/** Persists the overlay. Only callable from server actions / route handlers. */
export async function writeOverlay(overlay: DemoOverlay) {
  const jar = await cookies()
  jar.set(ADS_COOKIE, encode(overlay.ads.slice(-LIMITS.ads)), COOKIE_OPTIONS)
  jar.set(
    TRADES_COOKIE,
    encode(overlay.trades.slice(-LIMITS.trades)),
    COOKIE_OPTIONS
  )
  jar.set(
    MISC_COOKIE,
    encode({
      reviews: overlay.reviews.slice(-LIMITS.reviews),
      deletedAds: overlay.deletedAds.slice(-LIMITS.deleted),
      profile: overlay.profile,
    }),
    COOKIE_OPTIONS
  )
}

export const DEMO_LIMITS = LIMITS
