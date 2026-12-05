import { NextResponse, type NextRequest } from 'next/server'

import { isSupabaseConfigured } from '@/lib/config'
import { createClient } from '@/lib/supabase/server'
import { safeRedirectPath } from '@/lib/validation'

/** Completes Supabase email confirmation by exchanging the code for a session. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get('code')

  if (isSupabaseConfigured && code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const next = safeRedirectPath(searchParams.get('next'))
      return NextResponse.redirect(new URL(next, origin))
    }
  }

  return NextResponse.redirect(
    new URL('/auth/sign-in?error=confirmation', origin)
  )
}
