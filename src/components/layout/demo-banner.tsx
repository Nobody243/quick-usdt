import { Info } from 'lucide-react'

import { isDemoMode } from '@/lib/config'

/** Persistent notice shown on every page. */
export function DemoBanner() {
  return (
    <div className="border-b bg-muted text-muted-foreground">
      <p className="container flex items-start gap-2 py-1.5 text-xs leading-snug sm:items-center">
        <Info
          aria-hidden
          className="mt-0.5 size-3.5 shrink-0 text-primary-ink sm:mt-0"
        />
        <span>
          <strong className="font-medium text-foreground">
            {isDemoMode ? 'Demo mode.' : 'Portfolio project.'}
          </strong>{' '}
          {isDemoMode
            ? 'No real trades, funds or crypto are handled here. All traders, offers and reviews are fictional sample data.'
            : 'No real funds or crypto are handled here. Escrow and settlement are simulated.'}
        </span>
      </p>
    </div>
  )
}
