import { ArrowRight, ShoppingBag, Store } from 'lucide-react'

import { signInDemo } from '@/lib/actions/auth'

const PERSONAS = [
  {
    id: 'buyer',
    icon: ShoppingBag,
    title: 'Continue as sample buyer',
    description:
      'Browse offers, open trades, mark them as paid and leave reviews.',
  },
  {
    id: 'seller',
    icon: Store,
    title: 'Continue as sample seller',
    description:
      'Manage offers, publish new ones and release trades as a verified seller.',
  },
] as const

/**
 * Demo-mode sign-in. Each button is a plain form post to a server action that
 * sets a cookie naming the sample persona. No credentials are involved.
 */
export function DemoSignIn({ next }: { next: string }) {
  return (
    <div className="grid gap-3">
      {PERSONAS.map(({ id, icon: Icon, title, description }) => (
        <form key={id} action={signInDemo}>
          <input type="hidden" name="persona" value={id} />
          <input type="hidden" name="next" value={next} />
          <button
            type="submit"
            className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 rounded-lg border bg-card p-4 text-left transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="grid size-10 place-items-center rounded-md border bg-muted">
              <Icon aria-hidden className="size-5 text-primary-ink" />
            </span>
            <span className="grid gap-0.5">
              <span className="text-sm font-medium">{title}</span>
              <span className="text-xs text-muted-foreground">
                {description}
              </span>
            </span>
            <ArrowRight
              aria-hidden
              className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
            />
          </button>
        </form>
      ))}
    </div>
  )
}
