import type { PaymentMethodId } from '@/lib/constants'

export type Role = 'buyer' | 'seller' | 'admin'
export type KycStatus = 'none' | 'pending' | 'approved' | 'rejected'

/** Public profile. Never contains email or identity data. */
export interface Profile {
  id: string
  username: string
  full_name: string | null
  bio: string | null
  city: string | null
  role: Role
  kyc_status: KycStatus
  completed_trades: number
  rating: number
  review_count: number
  created_at: string
}

export interface SessionUser extends Profile {
  email: string | null
}

export type AdType = 'buy' | 'sell'
export type AdStatus = 'active' | 'paused'

/**
 * An offer. `type` is from the advertiser's point of view:
 * a "sell" ad sells USDT (the taker buys), a "buy" ad buys USDT.
 */
export interface Ad {
  id: string
  user_id: string
  type: AdType
  /** Fiat price of one USDT. */
  price: number
  /** USDT still available on the ad. */
  amount: number
  /** Order limits, in USDT. */
  min_order: number
  max_order: number
  payment_methods: PaymentMethodId[]
  terms: string | null
  status: AdStatus
  created_at: string
  updated_at: string
}

export interface AdWithAdvertiser extends Ad {
  advertiser: Profile
}

export type TradeStatus = 'pending' | 'paid' | 'released' | 'cancelled'
export type TradeAction = 'mark_paid' | 'release' | 'cancel'

export interface Trade {
  id: string
  ad_id: string | null
  buyer_id: string
  seller_id: string
  amount: number
  price: number
  payment_method: PaymentMethodId
  status: TradeStatus
  created_at: string
  updated_at: string
}

export interface TradeDetail extends Trade {
  buyer: Profile
  seller: Profile
  /** True when the current user has already reviewed this trade. */
  reviewed_by_me: boolean
}

export interface Review {
  id: string
  trade_id: string
  reviewer_id: string
  reviewee_id: string
  rating: number
  comment: string | null
  created_at: string
  reviewer: Pick<Profile, 'id' | 'username'>
}

export type KycSubmissionStatus = 'pending' | 'approved' | 'rejected'

export interface KycSubmission {
  id: string
  user_id: string
  full_name: string
  id_number: string
  phone: string
  address: string
  city: string
  country: string
  status: KycSubmissionStatus
  rejection_reason: string | null
  created_at: string
  reviewed_at: string | null
}

export interface KycSubmissionWithUser extends KycSubmission {
  user: Pick<Profile, 'id' | 'username'>
}

export type AdSort = 'best_price' | 'amount' | 'rating' | 'newest'

export interface AdFilters {
  type?: AdType
  paymentMethod?: PaymentMethodId
  /** Only ads whose limits allow an order of this many USDT. */
  amount?: number
  sort?: AdSort
  limit?: number
}

export interface AdInput {
  type: AdType
  price: number
  amount: number
  min_order: number
  max_order: number
  payment_methods: PaymentMethodId[]
  terms: string | null
}

export interface ProfileInput {
  full_name: string | null
  bio: string | null
  city: string | null
}

export interface KycInput {
  full_name: string
  id_number: string
  phone: string
  address: string
  city: string
  country: string
}

export interface OpenTradeInput {
  adId: string
  amount: number
  paymentMethod: PaymentMethodId
}

export interface ReviewInput {
  tradeId: string
  rating: number
  comment: string | null
}

export type DataErrorCode =
  | 'unauthenticated'
  | 'forbidden'
  | 'not_found'
  | 'invalid'
  | 'demo_disabled'
  | 'unknown'

/** Error with a message that is safe to show to the user. */
export class DataError extends Error {
  constructor(
    public code: DataErrorCode,
    message: string
  ) {
    super(message)
    this.name = 'DataError'
  }
}

/**
 * The single data-access contract. Pages and server actions only talk to this
 * interface; `getStore()` decides whether Supabase or the demo store backs it.
 *
 * Every mutation acts on behalf of the current session user, resolved inside
 * the store. Callers never pass a user id for "who is doing this".
 */
export interface DataStore {
  readonly mode: 'demo' | 'supabase'

  getSessionUser(): Promise<SessionUser | null>

  listAds(filters?: AdFilters): Promise<AdWithAdvertiser[]>
  getAd(id: string): Promise<AdWithAdvertiser | null>
  listAdsByUser(userId: string): Promise<AdWithAdvertiser[]>
  listMyAds(): Promise<Ad[]>
  createAd(input: AdInput): Promise<Ad>
  updateAd(id: string, input: AdInput): Promise<Ad>
  setAdStatus(id: string, status: AdStatus): Promise<void>
  deleteAd(id: string): Promise<void>

  getProfile(id: string): Promise<Profile | null>
  updateProfile(input: ProfileInput): Promise<void>

  listMyTrades(): Promise<TradeDetail[]>
  getTrade(id: string): Promise<TradeDetail | null>
  openTrade(input: OpenTradeInput): Promise<Trade>
  advanceTrade(id: string, action: TradeAction): Promise<Trade>
  /** Demo only: plays the other party's next step so the flow can be explored. */
  simulateCounterparty?(id: string): Promise<Trade>

  listReviewsFor(profileId: string): Promise<Review[]>
  createReview(input: ReviewInput): Promise<void>

  getMyKyc(): Promise<KycSubmission | null>
  submitKyc(input: KycInput): Promise<void>
  listKycSubmissions(): Promise<KycSubmissionWithUser[]>
  reviewKyc(id: string, approve: boolean, reason: string | null): Promise<void>
}
