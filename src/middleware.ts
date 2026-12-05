import { NextResponse, type NextRequest } from 'next/server'

import { isSupabaseConfigured } from '@/lib/config'
import { PROTECTED_PREFIXES } from '@/lib/constants'
import { refreshSupabaseSession } from '@/lib/supabase/middleware'

// Kept in sync with DEMO_USER_COOKIE in src/lib/data/demo/session.ts, which
// cannot be imported here because it depends on server-only APIs.
const DEMO_USER_COOKIE = 'qusdt_demo_user'

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )

  let response = NextResponse.next({ request })
  let isSignedIn: boolean

  if (isSupabaseConfigured) {
    const session = await refreshSupabaseSession(request)
    response = session.response
    isSignedIn = session.isSignedIn
  } else {
    const persona = request.cookies.get(DEMO_USER_COOKIE)?.value
    isSignedIn = persona === 'buyer' || persona === 'seller'
  }

  // This redirect is a convenience only. Every page and server action checks
  // the session again through the data layer.
  if (isProtected && !isSignedIn) {
    const url = request.nextUrl.clone()
    url.pathname = '/auth/sign-in'
    url.search = ''
    url.searchParams.set('next', `${pathname}${search}`)
    return NextResponse.redirect(url)
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}
