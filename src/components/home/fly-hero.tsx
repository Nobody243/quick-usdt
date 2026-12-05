'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { ArrowDown, ArrowUpRight, Check, Star } from 'lucide-react'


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
const CARD_GAP = 640

// Weighted towards neutral tiles; colour is the exception.
const DARK = ['#f2f2f2', '#f2f2f2', '#f2f2f2', '#d0d0d4', '#8a8a92', '#8a8a92', '#5b5b63', '#5d7dff', '#5d7dff', '#3fc98a', '#f0616d', '#ffd84a']
const LIGHT = ['#111114', '#111114', '#111114', '#2c2c31', '#6b6b72', '#6b6b72', '#9a9aa1', '#2f55f5', '#2f55f5', '#1a8f5a', '#c8323f', '#b98900']

const pad = (n: number) => String(n).padStart(2, '0')
const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

/** The trade, told in four stops. Each one is a working screen of the app. */
const STATIONS = [
  { title: 'Find an offer', detail: 'Marketplace · compare price, limits and methods' },
  { title: 'Open a trade', detail: 'Offer page · enter an amount, pick a method' },
  { title: 'Pay and confirm', detail: 'Trade page · each step belongs to one party' },
  { title: 'Released', detail: 'Dashboard · the trade closes and you leave a review' },
] as const

const TRADE_STEPS = ['Trade opened', 'Buyer marks it paid', 'Seller confirms payment', 'USDT released']
const TRADE_AMOUNT = 250

const PANEL =
  'absolute left-1/2 top-[42%] block w-[20.5rem] rounded-2xl border bg-card/95 p-5 text-left shadow-2xl shadow-black/40 backdrop-blur will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

/** Opacity that switches on once the panel's focus passes `at`. */
const on = (at: number, speed = 10): React.CSSProperties => ({
  opacity: `clamp(0, calc((var(--f, 0) - ${at}) * ${speed}), 1)`,
})

function PanelHead({ step, label, action }: { step: number; label: string; action: string }) {
  return (
    <span className="mb-4 flex items-center justify-between gap-3">
      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        {pad(step)} · {label}
      </span>
      <span className="flex items-center gap-1 font-mono text-[11px] text-primary-ink">
        {action}
        <ArrowUpRight aria-hidden className="size-3.5" />
      </span>
    </span>
  )
}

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
 * through it and past four screens of the product, in the order a trade
 * happens. Each screen animates as it comes into focus and links to the real page.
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
  const amountRef = useRef<HTMLSpanElement>(null)
  const payRef = useRef<HTMLSpanElement>(null)
  const stateRef = useRef<HTMLSpanElement>(null)
  const receivedRef = useRef<HTMLSpanElement>(null)

  const board = offers.slice(0, 4)
  const best = offers[0]
  const bestPrice = best ? Number(best.price.replace(/,/g, '')) || 0 : 0
  const bestMethods = best ? best.methods.split(' · ') : []

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!section || !canvas || !ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const cameraEnd =
      FIRST_CARD_Z + (STATIONS.length - 1) * CARD_GAP + FOCAL * 0.36
    const money = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
    const typed = String(TRADE_AMOUNT)
    const lastFocus = STATIONS.map(() => -1)

    /** Text inside a panel that follows its focus (0 far away, 1 fully arrived). */
    const animate = (i: number, f: number) => {
      if (i === 1) {
        const chars = Math.round(clamp01((f - 0.12) / 0.3) * typed.length)
        if (amountRef.current) amountRef.current.textContent = typed.slice(0, chars)
        const counted = clamp01((f - 0.42) / 0.45)
        const eased = 1 - Math.pow(1 - counted, 3)
        if (payRef.current)
          payRef.current.textContent = money.format(bestPrice * TRADE_AMOUNT * eased)
      } else if (i === 2) {
        const step = f < 0.12 ? 0 : Math.min(TRADE_STEPS.length, 1 + Math.floor((f - 0.12) / 0.22))
        if (stateRef.current)
          stateRef.current.textContent =
            step === 0
              ? 'Waiting to open'
              : `Step ${step} of ${TRADE_STEPS.length} · ${step === TRADE_STEPS.length ? 'complete' : 'in progress'}`
      } else if (i === 3) {
        const eased = 1 - Math.pow(1 - clamp01((f - 0.1) / 0.5), 3)
        if (receivedRef.current)
          receivedRef.current.textContent = (TRADE_AMOUNT * eased).toFixed(2)
      }
    }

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

      // Product screens, drifting past as real DOM links.
      let current = -1
      let best = 0
      STATIONS.forEach((_, i) => {
        const node = cardRefs.current[i]
        if (!node) return
        const depth = FOCAL + FIRST_CARD_Z + i * CARD_GAP - camera
        const scale = depth > 40 ? FOCAL / depth : 99
        const opacity =
          scale < 0.6 || scale > 2.4
            ? 0
            : Math.min(1, (scale - 0.6) / 0.35) * Math.min(1, (2.4 - scale) / 0.7)
        const side = i % 2 === 0 ? -1 : 1
        const narrow = width < 640
        const reach = narrow ? 34 : Math.min(width * 0.07, 96)
        // Never let a card grow or drift past the edge of the screen.
        const cardWidth = node.offsetWidth || 328
        // Each screen comes to rest near the middle at a readable size, then eases past.
        const settled = scale < 1.45 ? scale : 1.45 + (scale - 1.45) * 0.3
        const shown = Math.min(settled, narrow ? 1.12 : 1.7, (width - 24) / cardWidth)
        const room = Math.max(0, (width - cardWidth * shown) / 2 - 12)
        const x = side * Math.min(reach * Math.min(scale, 1.3), room)
        const y = (narrow ? 0 : i % 2 === 0 ? -14 : 14) * Math.min(scale, 1.3)
        // How far the screen has arrived: 0 when it first appears, 1 at full size.
        const focus = Math.round(clamp01((scale - 0.75) / 0.5) * 200) / 200
        if (focus !== lastFocus[i]) {
          lastFocus[i] = focus
          node.style.setProperty('--f', String(focus))
          animate(i, focus)
        }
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
        const station = STATIONS[current]
        if (indexRef.current) indexRef.current.textContent = pad(current + 1)
        if (nameRef.current) nameRef.current.textContent = station.title
        if (detailRef.current) detailRef.current.textContent = station.detail
        if (countRef.current)
          countRef.current.textContent = `${current + 1} of ${STATIONS.length}`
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
  }, [bestPrice])

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-title"
      className="relative h-[calc(100svh-3.5rem)] motion-safe:h-[420vh]"
    >
      <div className="sticky top-14 h-[calc(100svh-3.5rem)] overflow-hidden">
        <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />

        {/* The product, one screen per step of a trade. */}
        <ol className="motion-reduce:hidden">
          {/* 1. Marketplace */}
          <li>
            <Link
              ref={(node) => {
                cardRefs.current[0] = node
              }}
              href="/marketplace"
              tabIndex={-1}
              style={{ opacity: 0 }}
              className={PANEL}
            >
              <PanelHead step={1} label="Marketplace" action="Open" />
              <span className="mb-3 flex items-center justify-between gap-3">
                <span className="inline-flex rounded-full border p-0.5 font-mono text-[11px]">
                  <span className="rounded-full bg-buy px-3 py-1 text-background">Buy</span>
                  <span className="px-3 py-1 text-muted-foreground">Sell</span>
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {total} offers · best first
                </span>
              </span>
              <span className="grid">
                {board.map((offer, row) => (
                  <span
                    key={offer.id}
                    style={on(0.1 + row * 0.14, 8)}
                    className="relative flex items-center justify-between gap-3 border-t py-2.5"
                  >
                    {row === 0 ? (
                      <span
                        aria-hidden
                        style={on(0.72, 8)}
                        className="absolute -inset-x-2 inset-y-0.5 rounded-lg bg-buy/10 ring-1 ring-buy/30"
                      />
                    ) : null}
                    <span className="relative grid min-w-0">
                      <span className="truncate text-sm font-medium">{offer.name}</span>
                      <span className="truncate font-mono text-[10px] text-muted-foreground">
                        {offer.methods}
                      </span>
                    </span>
                    <span className="relative text-right">
                      <span className="num block text-base font-medium">{offer.price}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {row === 0 ? 'Best price' : `${fiat} / USDT`}
                      </span>
                    </span>
                  </span>
                ))}
              </span>
            </Link>
          </li>

          {/* 2. Offer page: the buy form */}
          <li>
            <Link
              ref={(node) => {
                cardRefs.current[1] = node
              }}
              href={best ? `/ads/${best.id}` : '/marketplace'}
              tabIndex={-1}
              style={{ opacity: 0 }}
              className={PANEL}
            >
              <PanelHead step={2} label="Offer" action="Open" />
              <span className="flex items-baseline justify-between gap-3">
                <span className="truncate text-sm font-medium">{best?.name ?? 'Best offer'}</span>
                <span className="num text-sm text-muted-foreground">
                  {best?.price} {fiat}
                </span>
              </span>
              <span className="mt-3 block text-xs text-muted-foreground">I want to buy</span>
              <span className="mt-1.5 flex h-11 items-center justify-between rounded-lg border bg-background px-3">
                <span className="num flex items-center text-lg">
                  <span ref={amountRef} />
                  <span aria-hidden className="ml-0.5 h-5 w-px animate-pulse bg-foreground" />
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">USDT</span>
              </span>
              <span className="mt-1 block font-mono text-[10px] text-muted-foreground">
                Limits {best?.limits}
              </span>
              <span className="mt-3 flex flex-wrap gap-1.5">
                {bestMethods.map((method, m) => (
                  <span
                    key={method}
                    className="relative rounded-full border px-2.5 py-1 font-mono text-[11px] text-muted-foreground"
                  >
                    {m === 0 ? (
                      <span
                        aria-hidden
                        style={on(0.34)}
                        className="absolute -inset-px grid place-items-center rounded-full bg-foreground text-background"
                      >
                        {method}
                      </span>
                    ) : null}
                    {method}
                  </span>
                ))}
              </span>
              <span className="mt-4 flex items-baseline justify-between border-t pt-3">
                <span className="text-xs text-muted-foreground">You pay</span>
                <span className="flex items-baseline gap-1.5">
                  <span ref={payRef} className="num text-2xl font-medium tracking-tight">
                    0
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">{fiat}</span>
                </span>
              </span>
              <span className="relative mt-3 grid h-10 place-items-center rounded-full border text-sm text-muted-foreground">
                <span
                  aria-hidden
                  style={on(0.85)}
                  className="absolute -inset-px grid place-items-center rounded-full bg-buy font-medium text-background"
                >
                  Buy USDT
                </span>
                Buy USDT
              </span>
            </Link>
          </li>

          {/* 3. Trade page: who moves next */}
          <li>
            <Link
              ref={(node) => {
                cardRefs.current[2] = node
              }}
              href="/trades"
              tabIndex={-1}
              style={{ opacity: 0 }}
              className={PANEL}
            >
              <PanelHead step={3} label="Trade" action="Open" />
              <span className="flex items-baseline justify-between gap-3">
                <span className="num text-lg font-medium">{TRADE_AMOUNT} USDT</span>
                <span ref={stateRef} className="font-mono text-[11px] text-muted-foreground">
                  Waiting to open
                </span>
              </span>
              <span className="mt-4 grid gap-0">
                {TRADE_STEPS.map((label, step) => {
                  const at = 0.12 + step * 0.22
                  return (
                    <span key={label} className="relative flex items-center gap-3 pb-4 last:pb-0">
                      {step < TRADE_STEPS.length - 1 ? (
                        <span aria-hidden className="absolute left-[11px] top-6 h-[calc(100%-1.5rem)] w-px bg-border">
                          <span style={on(at + 0.11)} className="absolute inset-0 bg-buy" />
                        </span>
                      ) : null}
                      <span className="relative grid size-6 shrink-0 place-items-center rounded-full border font-mono text-[10px] text-muted-foreground">
                        {step + 1}
                        <span
                          aria-hidden
                          style={on(at)}
                          className="absolute -inset-px grid place-items-center rounded-full bg-buy text-background"
                        >
                          <Check className="size-3.5" strokeWidth={3} />
                        </span>
                      </span>
                      <span className="grid">
                        <span className="text-sm">{label}</span>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {step === 0 || step === 1 ? 'Buyer' : 'Seller'}
                        </span>
                      </span>
                    </span>
                  )
                })}
              </span>
              <span className="mt-4 block border-t pt-3 font-mono text-[10px] leading-relaxed text-muted-foreground">
                Demo: escrow and settlement are simulated.
              </span>
            </Link>
          </li>

          {/* 4. Dashboard: receipt and review */}
          <li>
            <Link
              ref={(node) => {
                cardRefs.current[3] = node
              }}
              href="/dashboard"
              tabIndex={-1}
              style={{ opacity: 0 }}
              className={PANEL}
            >
              <PanelHead step={4} label="Receipt" action="Open" />
              <span className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-full bg-buy/15 text-buy">
                  <Check aria-hidden className="size-5" strokeWidth={2.5} />
                </span>
                <span className="grid">
                  <span className="text-sm font-medium">Trade released</span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    Sample trade with {best?.name ?? 'a seller'}
                  </span>
                </span>
              </span>
              <span className="mt-4 flex items-baseline gap-1.5">
                <span ref={receivedRef} className="num text-4xl font-medium tracking-tight">
                  0.00
                </span>
                <span className="text-xs text-muted-foreground">USDT received</span>
              </span>
              <span className="mt-4 grid gap-1.5 border-t pt-3 font-mono text-[11px] text-muted-foreground">
                <span className="flex justify-between">
                  <span>Rate</span>
                  <span className="num text-foreground">
                    {best?.price} {fiat}
                  </span>
                </span>
                <span className="flex justify-between">
                  <span>Paid with</span>
                  <span className="text-foreground">{bestMethods[0] ?? 'Bank transfer'}</span>
                </span>
              </span>
              <span className="mt-4 flex items-center justify-between border-t pt-3">
                <span className="text-xs text-muted-foreground">Rate the seller</span>
                <span className="flex gap-1">
                  {[0, 1, 2, 3, 4].map((star) => (
                    <span key={star} className="relative text-muted-foreground/40">
                      <Star aria-hidden className="size-4" />
                      <Star
                        aria-hidden
                        style={on(0.5 + star * 0.09, 14)}
                        className="absolute inset-0 size-4 fill-current text-foreground"
                      />
                    </span>
                  ))}
                </span>
              </span>
            </Link>
          </li>
        </ol>

        {/* Opening state: pitch, call to action and the wordmark. */}
        <div ref={introRef} className="absolute inset-x-0 bottom-0 will-change-transform">
          <div className="container flex flex-wrap items-end justify-between gap-6 pb-4">
            <p className="max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
              <span className="text-foreground">
                Peer-to-peer USDT, priced in rupees.
              </span>{' '}
              Compare offers side by side, pay with a method you already use, and
              follow every trade from open to release. Scroll to walk through a
              trade.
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
              01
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
            Sample data · move the pointer, or click the sign
          </p>
        ) : null}
      </div>
    </section>
  )
}
