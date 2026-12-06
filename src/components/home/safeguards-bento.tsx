import { BadgeCheck, Lock, LockOpen, Star } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Reveal } from '@/components/motion/reveal'

function Tile({
  className,
  delay,
  children,
}: {
  className?: string
  delay?: number
  children: React.ReactNode
}) {
  return (
    <Reveal
      as="li"
      delay={delay}
      className={cn(
        'group relative overflow-hidden rounded-3xl border bg-card p-7 transition-colors duration-300 hover:border-foreground/40 sm:p-8',
        className
      )}
    >
      {children}
    </Reveal>
  )
}

const RULES = [
  ['mark_paid', 'buyer'],
  ['release', 'seller'],
  ['cancel', 'either, while pending'],
]

/** The safeguards as tiles of different sizes, each with one small loop. */
export function SafeguardsBento({ isSample }: { isSample: boolean }) {
  return (
    <ul className="mt-12 grid gap-4 md:grid-cols-3 md:grid-rows-[auto_auto]">
      <Tile className="md:col-span-2">
        <div className="grid gap-8 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="grid gap-3">
            <p className="eyebrow">Identity</p>
            <h3 className="display text-3xl sm:text-4xl">
              Verified sellers only.
            </h3>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Posting offers requires an approved identity check. Buyers can
              trade without one.
            </p>
          </div>
          <div
            aria-hidden
            className="relative grid size-32 place-items-center justify-self-start rounded-full border border-dashed sm:size-36 sm:justify-self-end"
          >
            <span className="bento-stamp grid size-24 place-items-center rounded-full bg-buy text-background shadow-lg sm:size-28">
              <BadgeCheck className="size-11" strokeWidth={1.6} />
            </span>
          </div>
        </div>
      </Tile>

      <Tile className="md:row-span-2" delay={90}>
        <div className="flex h-full flex-col gap-6">
          <div
            aria-hidden
            className="relative grid size-14 place-items-center rounded-2xl border"
          >
            <LockOpen className="bento-lock-open absolute size-6" />
            <Lock className="bento-lock-shut absolute size-6" />
          </div>
          <div className="grid gap-3">
            <p className="eyebrow">Rules</p>
            <h3 className="display text-3xl">
              One rule set, enforced on the server.
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Who may pay, release or cancel is decided by database functions
              and row level security, not by the browser.
            </p>
          </div>
          <dl className="mt-auto grid gap-0 overflow-hidden rounded-xl border font-mono text-xs">
            {RULES.map(([action, who]) => (
              <div
                key={action}
                className="flex items-center justify-between gap-3 border-b px-3.5 py-2.5 last:border-0"
              >
                <dt>{action}</dt>
                <dd className="text-right text-muted-foreground">{who}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Tile>

      <Tile delay={120}>
        <div className="grid gap-5">
          <div aria-hidden className="flex gap-1.5">
            {Array.from({ length: 5 }, (_, index) => (
              <Star
                key={index}
                className="bento-star size-7"
                style={{ animationDelay: `${index * 0.22}s` }}
              />
            ))}
          </div>
          <div className="grid gap-3">
            <p className="eyebrow">Reputation</p>
            <h3 className="display text-2xl sm:text-3xl">
              Reviews from completed trades.
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Only the two parties of a completed trade can leave one, once
              each.
            </p>
          </div>
        </div>
      </Tile>

      <Tile className="bg-muted/50" delay={180}>
        <div className="grid h-full content-between gap-6">
          <p className="eyebrow">
            {isSample ? 'In this demo' : 'Good to know'}
          </p>
          <div className="grid gap-3">
            <h3 className="display text-2xl sm:text-3xl">
              The escrow is simulated.
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Releasing a trade changes its state and updates reputations. No
              USDT is held or transferred.
            </p>
          </div>
        </div>
      </Tile>
    </ul>
  )
}
