import 'server-only'

import { randomBytes } from 'crypto'

import {
  assertCanOpenTrade,
  filterAndSortAds,
  nextStatus,
  takerSide,
} from '../rules'
import {
  DataError,
  type Ad,
  type AdWithAdvertiser,
  type DataStore,
  type Profile,
  type Review,
  type SessionUser,
  type Trade,
  type TradeAction,
  type TradeDetail,
} from '../types'
import {
  DEMO_USER_IDS,
  SEED_ADS,
  SEED_PROFILES,
  SEED_REVIEWS,
  SEED_TRADES,
  type SeedReview,
} from './seed'
import {
  DEMO_LIMITS,
  readDemoPersona,
  readOverlay,
  writeOverlay,
  type DemoOverlay,
} from './session'

const newId = (prefix: string) => `${prefix}-${randomBytes(4).toString('hex')}`
const now = () => new Date().toISOString()

const KYC_DISABLED =
  'Identity verification is switched off in the demo. No documents or personal details are collected.'

/** Replaces seed rows with the visitor's overlay rows that share an id. */
function merge<T extends { id: string }>(seed: T[], overlay: T[]): T[] {
  const overridden = new Map(overlay.map((row) => [row.id, row]))
  const seedIds = new Set(seed.map((row) => row.id))
  return [
    ...seed.map((row) => overridden.get(row.id) ?? row),
    ...overlay.filter((row) => !seedIds.has(row.id)),
  ]
}

function upsert<T extends { id: string }>(
  rows: T[],
  row: T,
  limit: number,
  what: string
) {
  const index = rows.findIndex((r) => r.id === row.id)
  if (index >= 0) {
    rows[index] = row
  } else if (rows.length >= limit) {
    throw new DataError(
      'demo_disabled',
      `The demo keeps up to ${limit} changed ${what} per visitor. Sign out to reset the demo data.`
    )
  } else {
    rows.push(row)
  }
}

/** A read snapshot: seed data with one visitor's cookie overlay applied. */
class Snapshot {
  readonly profiles: Map<string, Profile>
  readonly ads: Ad[]
  readonly trades: Trade[]
  readonly reviews: SeedReview[]

  constructor(
    readonly overlay: DemoOverlay,
    readonly userId: string | null
  ) {
    this.profiles = new Map(SEED_PROFILES.map((p) => [p.id, p]))
    if (userId && overlay.profile) {
      const own = this.profiles.get(userId)
      if (own) this.profiles.set(userId, { ...own, ...overlay.profile })
    }
    const deleted = new Set(overlay.deletedAds)
    this.ads = merge(SEED_ADS, overlay.ads).filter((ad) => !deleted.has(ad.id))
    this.trades = merge(SEED_TRADES, overlay.trades)
    this.reviews = [...SEED_REVIEWS, ...overlay.reviews]
  }

  profile(id: string): Profile {
    const found = this.profiles.get(id)
    if (!found) throw new DataError('not_found', 'Trader not found.')
    return found
  }

  withAdvertiser(ad: Ad): AdWithAdvertiser {
    return { ...ad, advertiser: this.profile(ad.user_id) }
  }

  tradeDetail(trade: Trade): TradeDetail {
    return {
      ...trade,
      buyer: this.profile(trade.buyer_id),
      seller: this.profile(trade.seller_id),
      reviewed_by_me: this.reviews.some(
        (r) => r.trade_id === trade.id && r.reviewer_id === this.userId
      ),
    }
  }
}

async function snapshot() {
  const [persona, overlay] = await Promise.all([
    readDemoPersona(),
    readOverlay(),
  ])
  return new Snapshot(overlay, persona ? DEMO_USER_IDS[persona] : null)
}

function requireUser(snap: Snapshot): Profile {
  if (!snap.userId) {
    throw new DataError('unauthenticated', 'Sign in to the demo to continue.')
  }
  return snap.profile(snap.userId)
}

function requireSeller(snap: Snapshot): Profile {
  const user = requireUser(snap)
  if (user.role !== 'seller') {
    throw new DataError('forbidden', 'Only verified sellers can manage offers.')
  }
  return user
}

function ownAd(snap: Snapshot, id: string, userId: string): Ad {
  const ad = snap.ads.find((a) => a.id === id)
  if (!ad) throw new DataError('not_found', 'Offer not found.')
  if (ad.user_id !== userId) {
    throw new DataError('forbidden', 'You can only change your own offers.')
  }
  return ad
}

function participantTrade(snap: Snapshot, id: string, userId: string): Trade {
  const trade = snap.trades.find((t) => t.id === id)
  if (!trade || (trade.buyer_id !== userId && trade.seller_id !== userId)) {
    throw new DataError('not_found', 'Trade not found.')
  }
  return trade
}

async function saveTrade(snap: Snapshot, trade: Trade) {
  upsert(snap.overlay.trades, trade, DEMO_LIMITS.trades, 'trades')
  await writeOverlay(snap.overlay)
  return trade
}

async function saveAd(snap: Snapshot, ad: Ad) {
  upsert(snap.overlay.ads, ad, DEMO_LIMITS.ads, 'offers')
  await writeOverlay(snap.overlay)
  return ad
}

export const demoStore: DataStore = {
  mode: 'demo',

  async getSessionUser(): Promise<SessionUser | null> {
    const snap = await snapshot()
    if (!snap.userId) return null
    const profile = snap.profile(snap.userId)
    return { ...profile, email: `${profile.username}@demo.invalid` }
  },

  async listAds(filters) {
    const snap = await snapshot()
    return filterAndSortAds(
      snap.ads.map((ad) => snap.withAdvertiser(ad)),
      filters
    )
  },

  async getAd(id) {
    const snap = await snapshot()
    const ad = snap.ads.find((a) => a.id === id)
    if (!ad) return null
    if (ad.status !== 'active' && ad.user_id !== snap.userId) return null
    return snap.withAdvertiser(ad)
  },

  async listAdsByUser(userId) {
    const snap = await snapshot()
    return filterAndSortAds(
      snap.ads
        .filter((ad) => ad.user_id === userId)
        .map((ad) => snap.withAdvertiser(ad))
    )
  },

  async listMyAds() {
    const snap = await snapshot()
    const user = requireUser(snap)
    return snap.ads
      .filter((ad) => ad.user_id === user.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
  },

  async createAd(input) {
    const snap = await snapshot()
    const user = requireSeller(snap)
    const timestamp = now()
    return saveAd(snap, {
      ...input,
      terms: input.terms?.slice(0, 300) ?? null,
      id: newId('ad'),
      user_id: user.id,
      status: 'active',
      created_at: timestamp,
      updated_at: timestamp,
    })
  },

  async updateAd(id, input) {
    const snap = await snapshot()
    const user = requireSeller(snap)
    const existing = ownAd(snap, id, user.id)
    return saveAd(snap, {
      ...existing,
      ...input,
      terms: input.terms?.slice(0, 300) ?? null,
      updated_at: now(),
    })
  },

  async setAdStatus(id, status) {
    const snap = await snapshot()
    const user = requireSeller(snap)
    const existing = ownAd(snap, id, user.id)
    await saveAd(snap, { ...existing, status, updated_at: now() })
  },

  async deleteAd(id) {
    const snap = await snapshot()
    const user = requireSeller(snap)
    ownAd(snap, id, user.id)
    snap.overlay.ads = snap.overlay.ads.filter((ad) => ad.id !== id)
    if (SEED_ADS.some((ad) => ad.id === id)) snap.overlay.deletedAds.push(id)
    await writeOverlay(snap.overlay)
  },

  async getProfile(id) {
    const snap = await snapshot()
    return snap.profiles.get(id) ?? null
  },

  async updateProfile(input) {
    const snap = await snapshot()
    requireUser(snap)
    snap.overlay.profile = input
    await writeOverlay(snap.overlay)
  },

  async listMyTrades() {
    const snap = await snapshot()
    const user = requireUser(snap)
    return snap.trades
      .filter((t) => t.buyer_id === user.id || t.seller_id === user.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((t) => snap.tradeDetail(t))
  },

  async getTrade(id) {
    const snap = await snapshot()
    const user = requireUser(snap)
    const trade = snap.trades.find((t) => t.id === id)
    if (!trade || (trade.buyer_id !== user.id && trade.seller_id !== user.id)) {
      return null
    }
    return snap.tradeDetail(trade)
  },

  async openTrade(input) {
    const snap = await snapshot()
    const user = requireUser(snap)
    const ad = snap.ads.find((a) => a.id === input.adId)
    if (!ad) throw new DataError('not_found', 'Offer not found.')
    assertCanOpenTrade(ad, user.id, input)
    const userIsBuyer = takerSide(ad) === 'buyer'
    const timestamp = now()
    return saveTrade(snap, {
      id: newId('tr'),
      ad_id: ad.id,
      buyer_id: userIsBuyer ? user.id : ad.user_id,
      seller_id: userIsBuyer ? ad.user_id : user.id,
      amount: input.amount,
      price: ad.price,
      payment_method: input.paymentMethod,
      status: 'pending',
      created_at: timestamp,
      updated_at: timestamp,
    })
  },

  async advanceTrade(id, action) {
    const snap = await snapshot()
    const user = requireUser(snap)
    const trade = participantTrade(snap, id, user.id)
    const status = nextStatus(trade, user.id, action)
    return saveTrade(snap, { ...trade, status, updated_at: now() })
  },

  async simulateCounterparty(id) {
    const snap = await snapshot()
    const user = requireUser(snap)
    const trade = participantTrade(snap, id, user.id)
    const otherId =
      trade.buyer_id === user.id ? trade.seller_id : trade.buyer_id
    const action: TradeAction | null =
      trade.status === 'pending' && trade.buyer_id === otherId
        ? 'mark_paid'
        : trade.status === 'paid' && trade.seller_id === otherId
          ? 'release'
          : null
    if (!action) {
      throw new DataError('invalid', 'The other party has nothing to do yet.')
    }
    const status = nextStatus(trade, otherId, action)
    return saveTrade(snap, { ...trade, status, updated_at: now() })
  },

  async listReviewsFor(profileId) {
    const snap = await snapshot()
    return snap.reviews
      .filter((r) => r.reviewee_id === profileId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((r): Review => {
        const reviewer = snap.profile(r.reviewer_id)
        return {
          ...r,
          reviewer: { id: reviewer.id, username: reviewer.username },
        }
      })
  },

  async createReview(input) {
    const snap = await snapshot()
    const user = requireUser(snap)
    const trade = participantTrade(snap, input.tradeId, user.id)
    if (trade.status !== 'released') {
      throw new DataError('invalid', 'Only completed trades can be reviewed.')
    }
    if (
      snap.reviews.some(
        (r) => r.trade_id === trade.id && r.reviewer_id === user.id
      )
    ) {
      throw new DataError('invalid', 'You have already reviewed this trade.')
    }
    if (snap.overlay.reviews.length >= DEMO_LIMITS.reviews) {
      throw new DataError(
        'demo_disabled',
        `The demo keeps up to ${DEMO_LIMITS.reviews} new reviews per visitor. Sign out to reset the demo data.`
      )
    }
    snap.overlay.reviews.push({
      id: newId('rv'),
      trade_id: trade.id,
      reviewer_id: user.id,
      reviewee_id:
        trade.buyer_id === user.id ? trade.seller_id : trade.buyer_id,
      rating: input.rating,
      comment: input.comment?.slice(0, 300) ?? null,
      created_at: now(),
    })
    await writeOverlay(snap.overlay)
  },

  async getMyKyc() {
    return null
  },

  async submitKyc() {
    throw new DataError('demo_disabled', KYC_DISABLED)
  },

  async listKycSubmissions() {
    throw new DataError('demo_disabled', KYC_DISABLED)
  },

  async reviewKyc() {
    throw new DataError('demo_disabled', KYC_DISABLED)
  },
}
