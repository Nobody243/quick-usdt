import 'server-only'

import { cache } from 'react'
import { redirect } from 'next/navigation'

import { getStore } from '@/lib/data'
import type { SessionUser } from '@/lib/data/types'

/** Current user for this request, or null. Deduplicated per request. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  return getStore().getSessionUser()
})

/** For protected pages: returns the user or redirects to sign-in. */
export async function requireUser(next: string): Promise<SessionUser> {
  const user = await getSessionUser()
  if (!user) redirect(`/auth/sign-in?next=${encodeURIComponent(next)}`)
  return user
}

export async function requireSeller(next: string): Promise<SessionUser> {
  const user = await requireUser(next)
  if (user.role !== 'seller') redirect('/kyc')
  return user
}
