import Link from 'next/link'

import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        'flex items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className
      )}
      aria-label="Quick USDT home"
    >
      <span
        aria-hidden
        className="grid size-7 place-items-center rounded-sm bg-primary font-mono text-sm font-bold text-primary-foreground"
      >
        Q
      </span>
      <span className="text-[15px] font-semibold tracking-tight">
        Quick<span className="font-mono text-muted-foreground">/USDT</span>
      </span>
    </Link>
  )
}
