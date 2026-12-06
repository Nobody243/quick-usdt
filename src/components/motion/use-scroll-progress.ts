'use client'

import { useEffect, useRef } from 'react'

/**
 * Writes how far an element has travelled up the viewport into `--p` (0 to 1)
 * on that element, so CSS can scrub transforms against the scroll position.
 * `from` and `to` are viewport fractions for the element's top edge: progress
 * is 0 while the top is below `from` and 1 once it has passed `to`.
 */
export function useScrollProgress<T extends HTMLElement>(
  options: { from?: number; to?: number } = {},
  onChange?: (progress: number) => void
) {
  const { from = 0.85, to = 0.35 } = options
  const ref = useRef<T | null>(null)
  const listener = useRef(onChange)
  listener.current = onChange

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const apply = (value: number) => {
      node.style.setProperty('--p', value.toFixed(4))
      listener.current?.(value)
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      apply(1)
      return
    }

    let frame = 0
    const update = () => {
      frame = 0
      const top = node.getBoundingClientRect().top
      const height = window.innerHeight
      const raw = (height * from - top) / (height * (from - to))
      apply(Math.min(1, Math.max(0, raw)))
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [from, to])

  return ref
}
