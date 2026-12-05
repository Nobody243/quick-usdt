import {
  DataError,
  type Ad,
  type AdFilters,
  type AdWithAdvertiser,
  type OpenTradeInput,
  type Trade,
  type TradeAction,
  type TradeStatus,
} from './types'

/**
 * Business rules shared by the UI and the demo store. The Supabase store
 * enforces the same rules inside SQL functions (see supabase/migrations).
 */

/** Which role a user plays in a trade opened against this ad. */
export function takerSide(ad: Pick<Ad, 'type'>): 'buyer' | 'seller' {
  return ad.type === 'sell' ? 'buyer' : 'seller'
}

export function maxOrderFor(ad: Pick<Ad, 'amount' | 'max_order'>) {
  return Math.min(ad.amount, ad.max_order)
}

export function assertCanOpenTrade(
  ad: Ad,
  userId: string,
  input: OpenTradeInput
) {
  if (ad.status !== 'active') {
    throw new DataError('invalid', 'This offer is no longer active.')
  }
  if (ad.user_id === userId) {
    throw new DataError('invalid', 'You cannot trade against your own offer.')
  }
  if (!ad.payment_methods.includes(input.paymentMethod)) {
    throw new DataError('invalid', 'That payment method is not accepted.')
  }
  if (!Number.isFinite(input.amount) || input.amount < ad.min_order) {
    throw new DataError('invalid', `Minimum order is ${ad.min_order} USDT.`)
  }
  if (input.amount > maxOrderFor(ad)) {
    throw new DataError('invalid', `Maximum order is ${maxOrderFor(ad)} USDT.`)
  }
}

const TRANSITIONS: Record<
  TradeAction,
  { from: TradeStatus[]; to: TradeStatus; by: 'buyer' | 'seller' | 'either' }
> = {
  mark_paid: { from: ['pending'], to: 'paid', by: 'buyer' },
  release: { from: ['paid'], to: 'released', by: 'seller' },
  cancel: { from: ['pending'], to: 'cancelled', by: 'either' },
}

/** Actions the given participant may take on the trade right now. */
export function availableActions(trade: Trade, userId: string): TradeAction[] {
  const side =
    trade.buyer_id === userId
      ? 'buyer'
      : trade.seller_id === userId
        ? 'seller'
        : null
  if (!side) return []
  return (Object.keys(TRANSITIONS) as TradeAction[]).filter((action) => {
    const rule = TRANSITIONS[action]
    return (
      rule.from.includes(trade.status) &&
      (rule.by === 'either' || rule.by === side)
    )
  })
}

export function nextStatus(
  trade: Trade,
  userId: string,
  action: TradeAction
): TradeStatus {
  if (!availableActions(trade, userId).includes(action)) {
    throw new DataError('forbidden', 'That action is not available right now.')
  }
  return TRANSITIONS[action].to
}

export function filterAndSortAds(
  ads: AdWithAdvertiser[],
  filters: AdFilters = {}
) {
  const { type, paymentMethod, amount, sort = 'best_price', limit } = filters
  const result = ads.filter(
    (ad) =>
      ad.status === 'active' &&
      (!type || ad.type === type) &&
      (!paymentMethod || ad.payment_methods.includes(paymentMethod)) &&
      (!amount || (amount >= ad.min_order && amount <= maxOrderFor(ad)))
  )

  // "Best price" depends on the side: takers of sell ads want the lowest
  // price, takers of buy ads want the highest.
  const priceRank = (ad: Ad) => (ad.type === 'sell' ? ad.price : -ad.price)

  result.sort((a, b) => {
    switch (sort) {
      case 'amount':
        return b.amount - a.amount
      case 'rating':
        return (
          b.advertiser.rating - a.advertiser.rating ||
          b.advertiser.completed_trades - a.advertiser.completed_trades
        )
      case 'newest':
        return b.created_at.localeCompare(a.created_at)
      default:
        return a.type === b.type
          ? priceRank(a) - priceRank(b)
          : a.type === 'sell'
            ? -1
            : 1
    }
  })

  return limit ? result.slice(0, limit) : result
}
