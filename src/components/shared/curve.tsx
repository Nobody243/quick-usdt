import { cn } from '@/lib/utils'

const SHAPES = {
  /** Rises in the middle, like the top of a hill. */
  dome: 'M0 100C360 -30 1080 -30 1440 100z',
  /** One long sweep that climbs from left to right. */
  sweep: 'M0 100C520 100 900 0 1440 0v100z',
}

/**
 * A curved edge between two sections. It sits at the bottom of one section
 * and is filled with the colour of the next, so the change of colour follows
 * an arc. With `hang` it sits at the top of a section instead and carries the
 * colour of the one above.
 */
export function Curve({
  shape = 'dome',
  className,
  under,
  mirror = false,
  hang = false,
}: {
  shape?: keyof typeof SHAPES
  /** Sets the fill, for example `fill-buy`. */
  className?: string
  /** A solid fill drawn first, for when the main fill is see-through. */
  under?: string
  mirror?: boolean
  hang?: boolean
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 100"
      preserveAspectRatio="none"
      className={cn(
        'relative block h-10 w-full sm:h-16 lg:h-24',
        hang ? '-mt-px -scale-y-100' : '-mb-px',
        mirror && '-scale-x-100',
        className
      )}
    >
      {under ? <path d={SHAPES[shape]} className={under} /> : null}
      <path d={SHAPES[shape]} />
    </svg>
  )
}
