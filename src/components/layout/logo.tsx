import Link from 'next/link'

import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        'flex items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className
      )}
      aria-label="Quick USDT home"
    >
      <span
        aria-hidden
        className="grid size-7 place-items-center rounded-full bg-foreground text-[15px] font-semibold leading-none text-background"
      >
        $
      </span>
      <span className="whitespace-nowrap text-[17px] font-medium tracking-[-0.04em]">
        Quick USDT
      </span>
    </Link>
  )
}
