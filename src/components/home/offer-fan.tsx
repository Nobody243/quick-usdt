'use client'

import { Children } from 'react'

import { useScrollProgress } from '@/components/motion/use-scroll-progress'

/**
 * Lays its children out as a fanned stack that spreads into a row as the
 * section scrolls into view. Each card also leans toward the pointer. On
 * narrow screens the cards simply stack.
 */
export function OfferFan({ children }: { children: React.ReactNode }) {
  const ref = useScrollProgress<HTMLUListElement>({ from: 0.88, to: 0.28 })
  const items = Children.toArray(children)
  const middle = (items.length - 1) / 2

  return (
    <ul
      ref={ref}
      className="offer-fan mt-12 grid gap-4 md:grid-cols-3 md:[perspective:1400px]"
    >
      {items.map((child, index) => (
        <li
          key={index}
          className="offer-fan-card"
          style={
            {
              '--slot': middle - index,
              '--lift': Math.abs(middle - index),
              zIndex: 10 - Math.abs(middle - index),
            } as React.CSSProperties
          }
          onPointerMove={(event) => {
            if (event.pointerType !== 'mouse') return
            const box = event.currentTarget.getBoundingClientRect()
            const x = (event.clientX - box.left) / box.width - 0.5
            const y = (event.clientY - box.top) / box.height - 0.5
            event.currentTarget.style.setProperty('--tilt-y', `${x * 9}deg`)
            event.currentTarget.style.setProperty('--tilt-x', `${y * -9}deg`)
          }}
          onPointerLeave={(event) => {
            event.currentTarget.style.setProperty('--tilt-y', '0deg')
            event.currentTarget.style.setProperty('--tilt-x', '0deg')
          }}
        >
          <div className="offer-fan-tilt h-full">{child}</div>
        </li>
      ))}
    </ul>
  )
}
