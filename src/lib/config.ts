/**
 * Runtime configuration. The app has two modes:
 *  - "supabase": both public Supabase env vars are set, real auth and database.
 *  - "demo": no env vars, everything runs on built-in fictional sample data.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? ''
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? ''

export const supabaseConfig = { url, anonKey }

export const isSupabaseConfigured =
  /^https?:\/\//.test(url) && anonKey.length > 0

export const isDemoMode = !isSupabaseConfigured

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
  'http://localhost:3000'

export const REPO_URL = 'https://github.com/Nobody243/quick-usdt'
