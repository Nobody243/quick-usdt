'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { ArrowDown } from 'lucide-react'

import { cn } from '@/lib/utils'

export interface FlyOffer {
  id: string
  name: string
  /** What the visitor does by taking the offer. */
  action: 'Buy' | 'Sell'
  price: string
  limits: string
  methods: string
}

interface Particle {
  x: number
  y: number
  z: number
  tx: number
  ty: number
  tz: number
  vx: number
  vy: number
  size: number
  tint: number
  /** Part of the dollar sign (true) or the surrounding field (false). */
  glyph: boolean
}

const FOCAL = 720
const FIRST_CARD_Z = 1050
const CARD_GAP = 430

// Weighted towards neutral tiles; colour is the exception.
const DARK = ['#f2f2f2', '#f2f2f2', '#f2f2f2', '#d0d0d4', '#8a8a92', '#8a8a92', '#5b5b63', '#5d7dff', '#5d7dff', '#3fc98a', '#f0616d', '#ffd84a']
const LIGHT = ['#111114', '#111114', '#111114', '#2c2c31', '#6b6b72', '#6b6b72', '#9a9aa1', '#2f55f5', '#2f55f5', '#1a8f5a', '#c8323f', '#b98900']

const pad = (n: number) => String(n).padStart(3, '0')

/** Sample points inside a "$" drawn to an offscreen canvas. */
function sampleGlyph(count: number, height: number) {
  const size = 420
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return []
  ctx.fillStyle = '#000'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `700 ${size * 0.92}px "Inter Tight", "Helvetica Neue", Arial, sans-serif`
  ctx.fillText('$', size / 2, size / 2 + size * 0.03)
  const { data } = ctx.getImageData(0, 0, size, size)

  const points: [number, number][] = []
  for (let y = 0; y < size; y += 3) {
    for (let x = 0; x < size; x += 3) {
      if (data[(y * size + x) * 4 + 3] > 128) points.push([x, y])
    }
  }
  if (points.length === 0) return []
  const scale = height / size
  return Array.from({ length: count }, () => {
    const [x, y] = points[Math.floor(Math.random() * points.length)]
    return [
      (x - size / 2 + (Math.random() - 0.5) * 3) * scale,
      (y - size / 2 + (Math.random() - 0.5) * 3) * scale,
    ] as [number, number]
  })
}

/**
 * Home page hero. A dollar sign built from a few thousand tiles: it turns
 * slowly, scatters from the pointer and reforms. Scrolling flies the camera
 * through it and past a handful of live offers, each a real link.
 */
export function FlyHero({
  offers,
  total,
  fiat,
  isSample,
}: {
  offers: FlyOffer[]
  total: number
  fiat: string
  isSample: boolean
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const introRef = useRef<HTMLDivElement>(null)
  const hudRef = useRef<HTMLDivElement>(null)
  const indexRef = useRef<HTMLSpanElement>(null)
  const nameRef = useRef<HTMLSpanElement>(null)
  const detailRef = useRef<HTMLSpanElement>(null)
  const countRef = useRef<HTMLSpanElement>(null)
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([])

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!section || !canvas || !ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const cameraEnd =
      FIRST_CARD_Z + Math.max(0, offers.length - 1) * CARD_GAP + FOCAL * 0.85

    let width = 0
    let height = 0
    let particles: Particle[] = []
    let frame = 0
    let visible = true
    let lastCard = -1
    const pointer = { x: -9999, y: -9999, active: false }

    const build = () => {
      const stage = canvas.parentElement
      if (!stage) return
      width = stage.clientWidth
      height = stage.clientHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const small = width < 768
      const glyphHeight = Math.min(height * 0.6, small ? 380 : 560)
      const glyph = sampleGlyph(small ? 1500 : 3000, glyphHeight)
      const field = small ? 320 : 720

      particles = [
        ...glyph.map(([tx, ty]): Particle => {
          const tz = (Math.random() - 0.5) * 70
          return {
            // Start scattered so the sign assembles itself on load.
            x: reduce ? tx : tx * (2 + Math.random() * 3),
            y: reduce ? ty : ty * (2 + Math.random() * 3),
            z: tz,
            tx,
            ty,
            tz,
            vx: 0,
            vy: 0,
            size: 2 + Math.random() * 3.2,
            tint: Math.floor(Math.random() * DARK.length),
            glyph: true,
          }
        }),
        ...Array.from({ length: field }, (): Particle => {
          const x = (Math.random() - 0.5) * 3400
          const y = (Math.random() - 0.5) * 2100
          const z = -250 + Math.random() * (cameraEnd + 900)
          return {
            x,
            y,
            z,
            tx: x,
            ty: y,
            tz: z,
            vx: 0,
            vy: 0,
            size: 2 + Math.random() * 5,
            tint: Math.floor(Math.random() * DARK.length),
            glyph: false,
          }
        }),
      ]
    }

    const progress = () => {
      const box = section.getBoundingClientRect()
      const travel = box.height - window.innerHeight
      if (travel <= 0) return 0
      return Math.min(1, Math.max(0, -box.top / travel))
    }

    const draw = (time: number) => {
      const p = reduce ? 0 : progress()
      // Ease the first stretch so the sign lingers before the camera moves.
      const camera = cameraEnd * p * p * (3 - 2 * p) * (0.35 + 0.65 * p)
      const palette = document.documentElement.classList.contains('dark') ? DARK : LIGHT

      const cx = width / 2
      const cy = height * (width < 768 ? 0.36 : 0.4)
      const turn = reduce ? 0 : Math.sin(time * 0.00035) * 0.42 + (pointer.active ? (pointer.x / width - 0.5) * 0.5 : 0)
      const cos = Math.cos(turn)
      const sin = Math.sin(turn)
      // The sign loosens as the camera approaches it.
      const spread = 1 + Math.min(1, camera / FOCAL) * 1.4

      ctx.clearRect(0, 0, width, height)
      ctx.globalAlpha = 1

      for (const particle of particles) {
        let px = particle.x
        let pz = particle.z

        if (particle.glyph) {
          // Spring towards the target, with damping.
          particle.vx += (particle.tx * spread - particle.x) * 0.018
          particle.vy += (particle.ty * spread - particle.y) * 0.018
          particle.vx *= 0.86
          particle.vy *= 0.86
          particle.x += particle.vx
          particle.y += particle.vy
          px = particle.x * cos - particle.tz * sin
          pz = particle.x * sin + particle.tz * cos
        }

        const depth = FOCAL + pz - camera
        if (depth < 70) continue
        const scale = FOCAL / depth
        const sx = cx + px * scale
        const sy = cy + particle.y * scale
        if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) continue

        if (particle.glyph && pointer.active) {
          const dx = sx - pointer.x
          const dy = sy - pointer.y
          const distance = dx * dx + dy * dy
          if (distance < 130 * 130) {
            const d = Math.sqrt(distance) || 1
            const force = (1 - d / 130) * 2.6
            particle.vx += (dx / d) * force
            particle.vy += (dy / d) * force
          }
        }

        // Fade far tiles in, and tiles about to pass the camera out.
        const alpha = Math.min(1, depth / 260) * Math.min(1, 2400 / depth) * (particle.glyph ? 1 : 0.55)
        if (alpha <= 0.02) continue
        const w = particle.size * scale * 1.35
        const h = particle.size * scale
        ctx.globalAlpha = alpha
        ctx.fillStyle = palette[particle.tint]
        ctx.fillRect(sx - w / 2, sy - h / 2, w, h)
      }

      // Offers, drifting past as real DOM links.
      let current = -1
      let best = 0
      offers.forEach((_, i) => {
        const node = cardRefs.current[i]
        if (!node) return
        const depth = FOCAL + FIRST_CARD_Z + i * CARD_GAP - camera
        const scale = depth > 40 ? FOCAL / depth : 99
        const opacity =
          scale < 0.45 || scale > 2.3
            ? 0
            : Math.min(1, (scale - 0.45) / 0.3) * Math.min(1, (2.3 - scale) / 0.9)
        const side = i % 2 === 0 ? -1 : 1
        const narrow = width < 640
        const reach = narrow ? 34 : Math.min(width * 0.26, 330)
        // Never let a card grow or drift past the edge of the screen.
        const cardWidth = node.offsetWidth || 300
        const shown = Math.min(scale, narrow ? 1.12 : 2.4, (width - 24) / cardWidth)
        const room = Math.max(0, (width - cardWidth * shown) / 2 - 12)
        const x = side * (narrow ? Math.min(reach * scale, room) : reach * scale)
        const y = (i % 3 === 0 ? -70 : i % 3 === 1 ? 60 : -10) * scale
        node.style.opacity = String(opacity)
        node.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${shown})`
        node.style.pointerEvents = opacity > 0.55 ? 'auto' : 'none'
        node.style.zIndex = String(Math.round(scale * 10))
        node.tabIndex = opacity > 0.55 ? 0 : -1
        if (opacity > best) {
          best = opacity
          current = i
        }
      })

      if (current !== lastCard && current >= 0) {
        lastCard = current
        const offer = offers[current]
        if (indexRef.current) indexRef.current.textContent = pad(current + 1)
        if (nameRef.current) nameRef.current.textContent = offer.name
        if (detailRef.current)
          detailRef.current.textContent = `${offer.action} USDT · ${offer.price} ${fiat}`
        if (countRef.current)
          countRef.current.textContent = `${current + 1} of ${total} offers`
      }

      if (introRef.current) {
        const fade = Math.max(0, 1 - p / 0.07)
        introRef.current.style.opacity = String(fade)
        introRef.current.style.transform = `translateY(${p * 260}px)`
        introRef.current.style.pointerEvents = fade > 0.5 ? 'auto' : 'none'
      }
      if (hudRef.current) {
        hudRef.current.style.opacity = String(best > 0.1 ? Math.min(1, best * 1.6) : 0)
      }
    }

    const loop = (time: number) => {
      if (visible) draw(time)
      frame = requestAnimationFrame(loop)
    }

    build()
    // The glyph is sampled with the page font, so rebuild once it has loaded.
    document.fonts?.ready.then(build).catch(() => {})

    const resize = new ResizeObserver(build)
    resize.observe(canvas.parentElement!)
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    watch.observe(section)

    const move = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      pointer.x = event.clientX - box.left
      pointer.y = event.clientY - box.top
      pointer.active = true
    }
    const leave = () => {
      pointer.active = false
    }
    const burst = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      const x = event.clientX - box.left - width / 2
      const y = event.clientY - box.top - height * (width < 768 ? 0.36 : 0.4)
      for (const particle of particles) {
        if (!particle.glyph) continue
        const dx = particle.x - x
        const dy = particle.y - y
        const d = Math.sqrt(dx * dx + dy * dy) || 1
        if (d < 260) {
          const force = (1 - d / 260) * 26
          particle.vx += (dx / d) * force
          particle.vy += (dy / d) * force
        }
      }
    }

    if (reduce) {
      draw(0)
    } else {
      section.addEventListener('pointermove', move)
      section.addEventListener('pointerleave', leave)
      section.addEventListener('pointerdown', burst)
      frame = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      watch.disconnect()
      section.removeEventListener('pointermove', move)
      section.removeEventListener('pointerleave', leave)
      section.removeEventListener('pointerdown', burst)
    }
  }, [offers, total, fiat])

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-title"
      className="relative h-[calc(100svh-3.5rem)] motion-safe:h-[360vh]"
    >
      <div className="sticky top-14 h-[calc(100svh-3.5rem)] overflow-hidden">
        <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />

        {/* Offers the camera flies past. */}
        <ul className="motion-reduce:hidden">
          {offers.map((offer, i) => (
            <li key={offer.id}>
              <Link
                ref={(node) => {
                  cardRefs.current[i] = node
                }}
                href={`/ads/${offer.id}`}
                tabIndex={-1}
                style={{ opacity: 0 }}
                className="absolute left-1/2 top-[40%] block w-[17.5rem] rounded-2xl border bg-card/95 p-5 shadow-2xl shadow-black/40 backdrop-blur will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="truncate text-sm font-medium">{offer.name}</span>
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider',
                      offer.action === 'Buy' ? 'bg-buy/15 text-buy' : 'bg-sell/15 text-sell'
                    )}
                  >
                    {offer.action}
                  </span>
                </span>
                <span className="mt-4 flex items-baseline gap-1.5">
                  <span className="num text-4xl font-medium tracking-tight">{offer.price}</span>
                  <span className="text-xs text-muted-foreground">{fiat} / USDT</span>
                </span>
                <span className="mt-4 block border-t pt-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
                  {offer.limits}
                  <br />
                  {offer.methods}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {/* Opening state: pitch, call to action and the wordmark. */}
        <div ref={introRef} className="absolute inset-x-0 bottom-0 will-change-transform">
          <div className="container flex flex-wrap items-end justify-between gap-6 pb-4">
            <p className="max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
              <span className="text-foreground">
                Peer-to-peer USDT, priced in rupees.
              </span>{' '}
              Compare offers side by side, pay with a method you already use, and
              follow every trade from open to release. Scroll to fly through the
              market.
            </p>
            <Link
              href="/marketplace"
              className="group inline-flex h-12 items-center gap-3 rounded-full border border-foreground/20 bg-background/60 pl-6 pr-2 text-sm backdrop-blur transition-colors hover:border-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Explore the market
              <span className="grid size-8 place-items-center rounded-full border border-foreground/25 transition-transform group-hover:translate-y-0.5">
                <ArrowDown aria-hidden className="size-4" />
              </span>
            </Link>
          </div>
          <h1
            id="hero-title"
            className="display -mb-[0.09em] select-none whitespace-nowrap px-3 text-center text-[19.5vw] leading-[0.8] tracking-[-0.065em]"
          >
            Quick USDT
          </h1>
        </div>

        {/* In-flight readout. */}
        <div
          ref={hudRef}
          style={{ opacity: 0 }}
          className="container pointer-events-none absolute inset-x-0 bottom-6 flex items-end justify-between gap-6 transition-opacity duration-300 motion-reduce:hidden"
        >
          <p className="flex items-end gap-4">
            <span ref={indexRef} className="display text-6xl sm:text-7xl">
              001
            </span>
            <span className="grid pb-1.5 text-sm">
              <span ref={nameRef} className="font-medium" />
              <span ref={detailRef} className="font-mono text-xs text-muted-foreground" />
            </span>
          </p>
          <p className="flex items-center gap-4 pb-1.5 font-mono text-xs text-muted-foreground">
            <span ref={countRef} />
            <Link
              href="#market"
              className="pointer-events-auto hidden rounded-full border bg-background/70 px-4 py-2 text-foreground backdrop-blur transition-colors hover:border-foreground/50 sm:inline-block"
            >
              Skip to the market
            </Link>
          </p>
        </div>

        {isSample ? (
          <p className="container pointer-events-none absolute inset-x-0 top-4 hidden text-right font-mono text-[11px] text-muted-foreground sm:block">
            Sample offers · move the pointer, or click the sign
          </p>
        ) : null}
      </div>
    </section>
  )
}
