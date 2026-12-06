'use client'

import { useEffect, useState, type CSSProperties } from 'react'

const DIGITS = Array.from({ length: 20 }, (_, i) => i % 10)

/**
 * A short opening that plays each time the home page is loaded: the best price rolls
 * into place like a counter, then the panel lifts away. The animation is pure
 * CSS; the script only removes it once it has finished.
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
    // Already played since this page was loaded: coming back to the home
    // page from another page should not replay it. A refresh does.
    const seen = root.dataset.intro === 'seen'
    const timer = window.setTimeout(
      () => {
        root.dataset.intro = 'seen'
        setDone(true)
      },
      seen ? 0 : 2600
    )
    return () => window.clearTimeout(timer)
  }, [])

  if (done) return null

  let column = 0

  return (
    <>
      <div aria-hidden className="q-intro dark">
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
