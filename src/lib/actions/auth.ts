'use server'

import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { isDemoMode, siteUrl } from '@/lib/config'
import { clearDemoSession, writeDemoPersona } from '@/lib/data/demo/session'
import { createClient } from '@/lib/supabase/server'
import { safeRedirectPath, signInSchema, signUpSchema } from '@/lib/validation'
import { invalid, type ActionResult } from './result'

/** Demo mode: "sign in" as one of the two sample personas via a cookie. */
export async function signInDemo(formData: FormData) {
  if (!isDemoMode) redirect('/auth/sign-in')
  const persona = formData.get('persona')
  if (persona !== 'buyer' && persona !== 'seller') redirect('/auth/sign-in')
  await writeDemoPersona(persona)
  revalidatePath('/', 'layout')
  redirect(safeRedirectPath(formData.get('next')))
}

export async function signIn(
  input: unknown,
  next?: string
): Promise<ActionResult> {
  if (isDemoMode) return invalid('Use the demo sign-in buttons instead.')
  const parsed = signInSchema.safeParse(input)
  if (!parsed.success) return invalid()

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword(parsed.data)
  if (error) return invalid('Incorrect email or password.')

  revalidatePath('/', 'layout')
  redirect(safeRedirectPath(next))
}

export async function signUp(
  input: unknown
): Promise<ActionResult<{ needsEmailConfirmation: boolean }>> {
  if (isDemoMode) return invalid('Accounts cannot be created in the demo.')
  const parsed = signUpSchema.safeParse(input)
  if (!parsed.success) return invalid()

  const origin = (await headers()).get('origin') ?? siteUrl
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { username: parsed.data.username },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  })
  if (error) {
    console.error('[auth] sign-up failed:', error.message)
    return invalid(
      error.status === 422
        ? 'That password was not accepted. Try a longer one.'
        : 'Could not create the account. Please try again.'
    )
  }

  if (!data.session) return { ok: true, data: { needsEmailConfirmation: true } }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function signOut() {
  if (isDemoMode) {
    await clearDemoSession()
  } else {
    const supabase = await createClient()
    await supabase.auth.signOut()
  }
  revalidatePath('/', 'layout')
  redirect('/')
}
