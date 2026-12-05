import type { PaymentMethodId } from '@/lib/constants'
import { PAYMENT_METHODS } from '@/lib/constants'
import type { AdWithAdvertiser } from './types'

export interface MarketSummary {
  /** Lowest price a taker can buy USDT at. */
  bestBuy: number | null
  /** Highest price a taker can sell USDT at. */
  bestSell: number | null
  spread: number | null
  liquidity: number
  offerCount: number
  byMethod: {
    id: PaymentMethodId
    label: string
    best: number
    offers: number
  }[]
}

/** Derives order-book style headline numbers from the active offers. */
export function summarizeMarket(ads: AdWithAdvertiser[]): MarketSummary {
  const sellAds = ads.filter((ad) => ad.type === 'sell')
  const buyAds = ads.filter((ad) => ad.type === 'buy')
  const bestBuy = sellAds.length
    ? Math.min(...sellAds.map((a) => a.price))
    : null
  const bestSell = buyAds.length
    ? Math.max(...buyAds.map((a) => a.price))
    : null

  const byMethod = PAYMENT_METHODS.map((method) => {
    const matching = sellAds.filter((ad) =>
      ad.payment_methods.includes(method.id)
    )
    return {
      id: method.id,
      label: method.label,
      best: matching.length ? Math.min(...matching.map((a) => a.price)) : 0,
      offers: ads.filter((ad) => ad.payment_methods.includes(method.id)).length,
    }
  }).filter((m) => m.best > 0)

  return {
    bestBuy,
    bestSell,
    spread: bestBuy !== null && bestSell !== null ? bestBuy - bestSell : null,
    liquidity: ads.reduce((sum, ad) => sum + ad.amount, 0),
    offerCount: ads.length,
    byMethod,
  }
}
