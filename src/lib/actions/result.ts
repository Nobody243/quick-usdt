import { DataError } from '@/lib/data/types'

export type ActionResult<T = undefined> =
  { ok: true; data: T } | { ok: false; error: string }

/**
 * Runs a data-layer operation and converts failures into a serializable
 * result. Only `DataError` messages reach the client; anything unexpected is
 * logged server-side and replaced with a generic message.
 */
export async function attempt<T>(
  fn: () => Promise<T>
): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() }
  } catch (error) {
    if (error instanceof DataError) return { ok: false, error: error.message }
    console.error('[action]', error)
    return { ok: false, error: 'Something went wrong. Please try again.' }
  }
}

export function invalid(message = 'Please check the form and try again.') {
  return { ok: false as const, error: message }
}
