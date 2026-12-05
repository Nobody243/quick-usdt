import type { Ad } from '@/lib/data/types'

/** What a visitor does by taking this ad: taking a "sell" ad means buying. */
export function takerVerb(ad: Pick<Ad, 'type'>) {
  return ad.type === 'sell'
    ? ({ side: 'buy', label: 'Buy USDT', variant: 'buy' } as const)
    : ({ side: 'sell', label: 'Sell USDT', variant: 'sell' } as const)
}
