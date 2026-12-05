import 'server-only'

import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

import { isSupabaseConfigured, supabaseConfig } from '@/lib/config'

/**
 * Request-scoped Supabase client that acts as the signed-in user (anon key +
 * session cookies). Row level security applies to everything it does; the
 * service-role key is never used by this app.
 */
export async function createClient() {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured; the app is in demo mode.')
  }
  const cookieStore = await cookies()

  return createServerClient(supabaseConfig.url, supabaseConfig.anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(
        cookiesToSet: { name: string; value: string; options: CookieOptions }[]
      ) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options)
          }
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // The middleware refreshes the session, so this is safe to ignore.
        }
      },
    },
  })
}
