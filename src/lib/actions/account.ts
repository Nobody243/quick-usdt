'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { getStore } from '@/lib/data'
import { DataError } from '@/lib/data/types'
import { kycSchema, profileSchema } from '@/lib/validation'
import { attempt, invalid, type ActionResult } from './result'

export async function updateProfile(input: unknown): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input)
  if (!parsed.success) return invalid()
  const result = await attempt(async () => {
    await getStore().updateProfile(parsed.data)
    return undefined
  })
  if (result.ok) revalidatePath('/', 'layout')
  return result
}

export async function submitKyc(input: unknown): Promise<ActionResult> {
  const parsed = kycSchema.safeParse(input)
  if (!parsed.success) return invalid()
  const result = await attempt(async () => {
    await getStore().submitKyc(parsed.data)
    return undefined
  })
  if (result.ok) revalidatePath('/', 'layout')
  return result
}

const reviewKycSchema = z
  .object({
    id: z.string().min(1).max(64),
    approve: z.boolean(),
    reason: z.string().trim().max(300).nullable(),
  })
  .refine((v) => v.approve || (v.reason ?? '').length > 0, {
    message: 'A reason is required when rejecting.',
  })

export async function reviewKyc(input: unknown): Promise<ActionResult> {
  const parsed = reviewKycSchema.safeParse(input)
  if (!parsed.success) return invalid('A reason is required when rejecting.')
  const result = await attempt(async () => {
    const store = getStore()
    // The database function re-checks this; failing early gives a clear error.
    const user = await store.getSessionUser()
    if (user?.role !== 'admin') {
      throw new DataError(
        'forbidden',
        'Only admins can review verification requests.'
      )
    }
    await store.reviewKyc(
      parsed.data.id,
      parsed.data.approve,
      parsed.data.reason
    )
    return undefined
  })
  if (result.ok) revalidatePath('/', 'layout')
  return result
}
