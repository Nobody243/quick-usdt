'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { getStore } from '@/lib/data'
import { DataError } from '@/lib/data/types'
import {
  openTradeSchema,
  reviewSchema,
  tradeActionSchema,
} from '@/lib/validation'
import { attempt, invalid, type ActionResult } from './result'

export async function openTrade(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = openTradeSchema.safeParse(input)
  if (!parsed.success) return invalid('Enter a valid amount.')
  const result = await attempt(async () => {
    const trade = await getStore().openTrade(parsed.data)
    return { id: trade.id }
  })
  if (result.ok) revalidatePath('/', 'layout')
  return result
}

export async function advanceTrade(
  id: unknown,
  action: unknown
): Promise<ActionResult> {
  const parsed = tradeActionSchema.safeParse({ id, action })
  if (!parsed.success) return invalid()
  const result = await attempt(async () => {
    await getStore().advanceTrade(parsed.data.id, parsed.data.action)
    return undefined
  })
  if (result.ok) revalidatePath('/', 'layout')
  return result
}

/** Demo only: lets a visitor play the other party's next step. */
export async function simulateCounterparty(id: unknown): Promise<ActionResult> {
  const parsed = z.string().min(1).max(64).safeParse(id)
  if (!parsed.success) return invalid()
  const result = await attempt(async () => {
    const store = getStore()
    if (!store.simulateCounterparty) {
      throw new DataError('forbidden', 'This is only available in the demo.')
    }
    await store.simulateCounterparty(parsed.data)
    return undefined
  })
  if (result.ok) revalidatePath('/', 'layout')
  return result
}

export async function createReview(input: unknown): Promise<ActionResult> {
  const parsed = reviewSchema.safeParse(input)
  if (!parsed.success) return invalid('Choose a rating between 1 and 5.')
  const result = await attempt(async () => {
    await getStore().createReview(parsed.data)
    return undefined
  })
  if (result.ok) revalidatePath('/', 'layout')
  return result
}
