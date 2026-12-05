import 'server-only'

import { isSupabaseConfigured } from '@/lib/config'
import { demoStore } from './demo/store'
import { supabaseStore } from './supabase/store'
import type { DataStore } from './types'

/**
 * The only place that decides which backend serves data. Everything else
 * (pages, server actions) depends on the `DataStore` interface.
 */
export function getStore(): DataStore {
  return isSupabaseConfigured ? supabaseStore : demoStore
}

export * from './types'
