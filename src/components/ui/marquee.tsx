import { cn } from '@/lib/utils'

interface MarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Seconds for one full loop. */
  duration?: number
  pauseOnHover?: boolean
  children: React.ReactNode
}

/**
 * CSS-only horizontal marquee (adapted from the Magic UI marquee pattern).
 * The content is rendered twice; the copy is hidden from assistive tech.
 */
export function Marquee({
  className,
  duration = 40,
  pauseOnHover = true,
  children,
  ...props
}: MarqueeProps) {
  return (
    <div
      className={cn('group flex overflow-hidden', className)}
      style={
        {
          '--marquee-duration': `${duration}s`,
          '--marquee-gap': '0px',
        } as React.CSSProperties
      }
      {...props}
    >
      {[0, 1].map((copy) => (
        <div
          key={copy}
          aria-hidden={copy === 1}
          className={cn(
            'flex shrink-0 animate-marquee items-center',
            pauseOnHover && 'group-hover:[animation-play-state:paused]'
          )}
        >
          {children}
        </div>
      ))}
    </div>
  )
}
