'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { getStore } from '@/lib/data'
import { adSchema } from '@/lib/validation'
import { attempt, invalid, type ActionResult } from './result'

const idSchema = z.string().min(1).max(64)

function revalidateAds() {
  revalidatePath('/', 'layout')
}

function toInput(values: z.infer<typeof adSchema>) {
  return { ...values, terms: values.terms === '' ? null : values.terms }
}

export async function createAd(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = adSchema.safeParse(input)
  if (!parsed.success) return invalid()
  const result = await attempt(async () => {
    const ad = await getStore().createAd(toInput(parsed.data))
    return { id: ad.id }
  })
  if (result.ok) revalidateAds()
  return result
}

export async function updateAd(
  id: unknown,
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsedId = idSchema.safeParse(id)
  const parsed = adSchema.safeParse(input)
  if (!parsedId.success || !parsed.success) return invalid()
  const result = await attempt(async () => {
    const ad = await getStore().updateAd(parsedId.data, toInput(parsed.data))
    return { id: ad.id }
  })
  if (result.ok) revalidateAds()
  return result
}

export async function setAdStatus(
  id: unknown,
  status: unknown
): Promise<ActionResult> {
  const parsed = z
    .object({ id: idSchema, status: z.enum(['active', 'paused']) })
    .safeParse({ id, status })
  if (!parsed.success) return invalid()
  const result = await attempt(async () => {
    await getStore().setAdStatus(parsed.data.id, parsed.data.status)
    return undefined
  })
  if (result.ok) revalidateAds()
  return result
}

export async function deleteAd(id: unknown): Promise<ActionResult> {
  const parsed = idSchema.safeParse(id)
  if (!parsed.success) return invalid()
  const result = await attempt(async () => {
    await getStore().deleteAd(parsed.data)
    return undefined
  })
  if (result.ok) revalidateAds()
  return result
}
