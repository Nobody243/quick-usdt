import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/marketplace',
  '/create-ad',
  '/trades',
  '/account',
]

export async function middleware(request: NextRequest) {
  // Prepare a response that can be modified with cookies by Supabase helpers
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          // Mirror cookie changes onto the response
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Get user (if any) from Supabase session
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const url = request.nextUrl.clone()
  const pathname = url.pathname

  const isAuthPage = pathname === '/auth/sign-in' || pathname === '/auth/sign-up'
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + '/')) || /^\/ads\/.+/.test(pathname)

  // If not authenticated and trying to access protected route -> redirect to sign-in
  if (!user && isProtected) {
    url.pathname = '/auth/sign-in'
    return NextResponse.redirect(url)
  }

  // If authenticated and trying to access auth pages -> redirect to dashboard
  if (user && isAuthPage) {
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/marketplace/:path*',
    '/create-ad/:path*',
    '/ads/:path*',
    '/trades/:path*',
    '/account/:path*',
    '/auth/sign-in',
    '/auth/sign-up',
  ],
}
