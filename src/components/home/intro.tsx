'use client'

import { useEffect, useState, type CSSProperties } from 'react'

const KEY = 'qusdt-intro'

/** Runs before first paint, so a visitor who has seen the intro never sees it flash. */
const SKIP = `try{if(sessionStorage.getItem("${KEY}"))document.documentElement.dataset.intro="seen"}catch(e){}`

const DIGITS = Array.from({ length: 20 }, (_, i) => i % 10)

/**
 * A short opening for the first page load of a visit: the best price rolls
 * into place like a counter, then the panel lifts away. The animation is pure
 * CSS; the script only remembers that it has been shown.
 */
export function Intro({
  price,
  pair,
  isSample,
}: {
  /** Formatted price, for example "282.40". */
  price: string
  pair: string
  isSample: boolean
}) {
  const [done, setDone] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    let seen = root.dataset.intro === 'seen'
    try {
      seen = seen || sessionStorage.getItem(KEY) === '1'
      sessionStorage.setItem(KEY, '1')
    } catch {
      // Storage can be blocked; the intro then simply plays once per load.
    }
    const finish = () => {
      root.dataset.intro = 'seen'
      setDone(true)
    }
    const timer = window.setTimeout(finish, seen ? 0 : 2600)
    return () => {
      window.clearTimeout(timer)
      root.dataset.intro = 'seen'
    }
  }, [])

  if (done) return null

  let column = 0

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SKIP }} />
      <div aria-hidden className="q-intro">
        <div className="q-intro-body">
          <p className="q-intro-label">
            <span>{pair}</span>
            <span>{isSample ? 'Sample best price' : 'Best price'}</span>
          </p>
          <p className="q-intro-price">
            {price.split('').map((char, index) =>
              /\d/.test(char) ? (
                <span key={index} className="q-intro-digit">
                  <span
                    style={
                      {
                        '--d': Number(char),
                        '--i': column++,
                      } as CSSProperties
                    }
                  >
                    {DIGITS.map((digit, row) => (
                      <span key={row}>{digit}</span>
                    ))}
                  </span>
                </span>
              ) : (
                <span key={index}>{char}</span>
              )
            )}
          </p>
          <span className="q-intro-bar" />
          <p className="q-intro-brand">Quick USDT</p>
        </div>
        <svg
          className="q-intro-edge"
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
        >
          <path d="M0 0h1440C1080 130 360 130 0 0z" />
        </svg>
      </div>
    </>
  )
}
