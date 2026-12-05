import type { PaymentMethodId } from '@/lib/constants'
import type { Ad, Profile, Trade } from '../types'

/**
 * Fictional sample data for demo mode. Every trader, offer, trade and review
 * here is invented. Timestamps are relative to server start so the data
 * always looks recent.
 */

const START = Date.now()
const minutesAgo = (m: number) => new Date(START - m * 60_000).toISOString()
const daysAgo = (d: number) => minutesAgo(d * 24 * 60)

export const DEMO_USER_IDS = {
  buyer: 'u-demo-buyer',
  seller: 'u-demo-seller',
} as const

export type DemoPersona = keyof typeof DEMO_USER_IDS

function profile(
  id: string,
  username: string,
  full_name: string,
  city: string,
  bio: string,
  completed_trades: number,
  rating: number,
  review_count: number,
  joinedDaysAgo: number,
  role: Profile['role'] = 'seller'
): Profile {
  return {
    id,
    username,
    full_name,
    city,
    bio,
    role,
    kyc_status: role === 'seller' ? 'approved' : 'none',
    completed_trades,
    rating,
    review_count,
    created_at: daysAgo(joinedDaysAgo),
  }
}

export const SEED_PROFILES: Profile[] = [
  profile(
    DEMO_USER_IDS.buyer,
    'demo_buyer',
    'Demo Buyer',
    'Lahore',
    'Sample buyer account for exploring the demo.',
    7,
    4.9,
    3,
    64,
    'buyer'
  ),
  profile(
    DEMO_USER_IDS.seller,
    'demo_seller',
    'Demo Seller',
    'Karachi',
    'Sample verified seller account. Posts offers and releases trades.',
    148,
    4.8,
    4,
    410
  ),
  profile(
    'u-indus',
    'indus_otc',
    'Indus OTC',
    'Karachi',
    'Bank transfers confirmed within minutes during business hours.',
    912,
    4.9,
    3,
    780
  ),
  profile(
    'u-karakoram',
    'karakoram_desk',
    'Karakoram Desk',
    'Islamabad',
    'Large orders welcome. Raast preferred.',
    534,
    4.8,
    2,
    655
  ),
  profile(
    'u-ravi',
    'ravi_exchange',
    'Ravi Exchange',
    'Lahore',
    'Mobile wallets only, online most evenings.',
    287,
    4.7,
    2,
    402
  ),
  profile(
    'u-margalla',
    'margalla_p2p',
    'Margalla P2P',
    'Rawalpindi',
    'Small tickets, fast release.',
    163,
    4.9,
    1,
    230
  ),
  profile(
    'u-clifton',
    'clifton_coins',
    'Clifton Coins',
    'Karachi',
    'Weekdays 10:00 to 19:00 PKT.',
    98,
    4.6,
    1,
    175
  ),
  profile(
    'u-anarkali',
    'anarkali_fx',
    'Anarkali FX',
    'Lahore',
    'Buying USDT in any size up to my limit.',
    76,
    4.7,
    1,
    141
  ),
  profile(
    'u-hunza',
    'hunza_stable',
    'Hunza Stable',
    'Gilgit',
    'New on the platform, verified.',
    21,
    5.0,
    1,
    38
  ),
  profile(
    'u-mehran',
    'mehran_swap',
    'Mehran Swap',
    'Hyderabad',
    'Raast and bank transfer.',
    342,
    4.8,
    1,
    512
  ),
]

function ad(
  id: string,
  user_id: string,
  type: Ad['type'],
  price: number,
  amount: number,
  min_order: number,
  max_order: number,
  payment_methods: PaymentMethodId[],
  terms: string,
  createdMinutesAgo: number,
  status: Ad['status'] = 'active'
): Ad {
  const created_at = minutesAgo(createdMinutesAgo)
  return {
    id,
    user_id,
    type,
    price,
    amount,
    min_order,
    max_order,
    payment_methods,
    terms,
    status,
    created_at,
    updated_at: created_at,
  }
}

export const SEED_ADS: Ad[] = [
  ad(
    'ad-1001',
    'u-indus',
    'sell',
    282.4,
    18500,
    100,
    5000,
    ['bank_transfer', 'raast'],
    'Send from an account in your own name. Third-party payments are refunded and the trade is cancelled.',
    14
  ),
  ad(
    'ad-1002',
    'u-karakoram',
    'sell',
    282.55,
    42000,
    500,
    15000,
    ['raast', 'bank_transfer'],
    'Orders above 5,000 USDT: message first so I can confirm availability.',
    31
  ),
  ad(
    'ad-1003',
    DEMO_USER_IDS.seller,
    'sell',
    282.7,
    9600,
    50,
    2500,
    ['easypaisa', 'jazzcash', 'bank_transfer'],
    'Release within 10 minutes of confirmed payment. Include the trade reference in the payment note.',
    52
  ),
  ad(
    'ad-1004',
    'u-ravi',
    'sell',
    282.85,
    6200,
    20,
    1200,
    ['easypaisa', 'jazzcash'],
    'Wallet transfers only. No cash deposits.',
    75
  ),
  ad(
    'ad-1005',
    'u-margalla',
    'sell',
    283.1,
    2400,
    10,
    400,
    ['sadapay', 'nayapay', 'easypaisa'],
    'Good for small first trades.',
    96
  ),
  ad(
    'ad-1006',
    'u-mehran',
    'sell',
    283.25,
    27500,
    200,
    8000,
    ['raast', 'bank_transfer'],
    'Online 09:00 to 23:00 PKT.',
    140
  ),
  ad(
    'ad-1007',
    'u-clifton',
    'sell',
    283.6,
    5100,
    50,
    1500,
    ['bank_transfer'],
    'Weekdays only. Orders placed after 19:00 are released next morning.',
    205
  ),
  ad(
    'ad-1008',
    'u-hunza',
    'sell',
    283.9,
    1300,
    10,
    300,
    ['jazzcash', 'nayapay'],
    'New seller, small limits while I build history.',
    330
  ),
  ad(
    'ad-1009',
    DEMO_USER_IDS.seller,
    'sell',
    284.2,
    3000,
    25,
    800,
    ['sadapay', 'nayapay'],
    'App-to-app transfers only.',
    420
  ),
  ad(
    'ad-2001',
    'u-anarkali',
    'buy',
    281.6,
    12000,
    100,
    4000,
    ['bank_transfer', 'raast'],
    'I pay within 15 minutes of the trade opening.',
    22
  ),
  ad(
    'ad-2002',
    'u-karakoram',
    'buy',
    281.45,
    30000,
    1000,
    10000,
    ['raast'],
    'Raast only, instant settlement.',
    64
  ),
  ad(
    'ad-2003',
    DEMO_USER_IDS.seller,
    'buy',
    281.3,
    7500,
    50,
    2000,
    ['easypaisa', 'bank_transfer'],
    'Buying to restock. Payment sent as soon as you confirm your account details.',
    118
  ),
  ad(
    'ad-2004',
    'u-ravi',
    'buy',
    281.1,
    4000,
    20,
    1000,
    ['jazzcash', 'easypaisa'],
    'Evenings only.',
    260
  ),
  ad(
    'ad-2005',
    'u-indus',
    'buy',
    280.9,
    25000,
    500,
    12000,
    ['bank_transfer'],
    'Same-bank transfers settle fastest.',
    390
  ),
  ad(
    'ad-1010',
    DEMO_USER_IDS.seller,
    'sell',
    283.0,
    1500,
    20,
    500,
    ['raast'],
    'Paused while limits are reviewed.',
    900,
    'paused'
  ),
]

function trade(
  id: string,
  ad_id: string,
  buyer_id: string,
  seller_id: string,
  amount: number,
  price: number,
  payment_method: PaymentMethodId,
  status: Trade['status'],
  createdMinutesAgo: number,
  updatedMinutesAgo: number
): Trade {
  return {
    id,
    ad_id,
    buyer_id,
    seller_id,
    amount,
    price,
    payment_method,
    status,
    created_at: minutesAgo(createdMinutesAgo),
    updated_at: minutesAgo(updatedMinutesAgo),
  }
}

const B = DEMO_USER_IDS.buyer
const S = DEMO_USER_IDS.seller

export const SEED_TRADES: Trade[] = [
  // Demo buyer's history
  trade(
    'tr-5001',
    'ad-1001',
    B,
    'u-indus',
    350,
    282.4,
    'raast',
    'pending',
    6,
    6
  ),
  trade('tr-5002', 'ad-1003', B, S, 120, 282.7, 'easypaisa', 'paid', 38, 21),
  trade(
    'tr-5003',
    'ad-1004',
    B,
    'u-ravi',
    200,
    282.9,
    'jazzcash',
    'released',
    60 * 26,
    60 * 25
  ),
  trade(
    'tr-5004',
    'ad-1002',
    B,
    'u-karakoram',
    800,
    282.5,
    'raast',
    'released',
    60 * 24 * 4,
    60 * 24 * 4 - 18
  ),
  trade(
    'tr-5005',
    'ad-1005',
    B,
    'u-margalla',
    60,
    283.2,
    'sadapay',
    'cancelled',
    60 * 24 * 6,
    60 * 24 * 6 - 9
  ),
  trade(
    'tr-5006',
    'ad-1003',
    B,
    S,
    500,
    282.6,
    'bank_transfer',
    'released',
    60 * 24 * 9,
    60 * 24 * 9 - 25
  ),
  // Demo seller's other counterparties
  trade(
    'tr-6001',
    'ad-1003',
    'u-hunza',
    S,
    75,
    282.7,
    'jazzcash',
    'pending',
    11,
    11
  ),
  trade(
    'tr-6002',
    'ad-1009',
    'u-anarkali',
    S,
    640,
    284.2,
    'nayapay',
    'paid',
    47,
    15
  ),
  trade(
    'tr-6003',
    'ad-2003',
    S,
    'u-clifton',
    900,
    281.3,
    'bank_transfer',
    'pending',
    85,
    85
  ),
  trade(
    'tr-6004',
    'ad-1003',
    'u-margalla',
    S,
    1000,
    282.7,
    'bank_transfer',
    'released',
    60 * 30,
    60 * 29
  ),
  trade(
    'tr-6005',
    'ad-1009',
    'u-ravi',
    S,
    300,
    284.1,
    'sadapay',
    'released',
    60 * 24 * 3,
    60 * 24 * 3 - 14
  ),
  trade(
    'tr-6006',
    'ad-2003',
    S,
    'u-mehran',
    1500,
    281.2,
    'easypaisa',
    'cancelled',
    60 * 24 * 5,
    60 * 24 * 5 - 30
  ),
]

export interface SeedReview {
  id: string
  trade_id: string
  reviewer_id: string
  reviewee_id: string
  rating: number
  comment: string | null
  created_at: string
}

function review(
  id: string,
  trade_id: string,
  reviewer_id: string,
  reviewee_id: string,
  rating: number,
  comment: string,
  createdDaysAgo: number
): SeedReview {
  return {
    id,
    trade_id,
    reviewer_id,
    reviewee_id,
    rating,
    comment,
    created_at: daysAgo(createdDaysAgo),
  }
}

export const SEED_REVIEWS: SeedReview[] = [
  review(
    'rv-1',
    'tr-5004',
    B,
    'u-karakoram',
    5,
    'Released two minutes after the Raast transfer landed.',
    4
  ),
  review(
    'rv-2',
    'tr-5006',
    B,
    S,
    5,
    'Clear instructions and quick release.',
    9
  ),
  review(
    'rv-3',
    'tr-5006',
    S,
    B,
    5,
    'Paid promptly from a matching account name.',
    9
  ),
  review(
    'rv-4',
    'tr-6004',
    'u-margalla',
    S,
    5,
    'Smooth trade for a larger amount.',
    1.2
  ),
  review(
    'rv-5',
    'tr-6005',
    'u-ravi',
    S,
    4,
    'Took a little while to respond, otherwise fine.',
    3
  ),
  review(
    'rv-6',
    'tr-6004',
    S,
    'u-margalla',
    5,
    'Good counterparty, would trade again.',
    1.2
  ),
  review(
    'rv-7',
    'tr-x1',
    'u-anarkali',
    S,
    5,
    'Rate matched the listing exactly.',
    12
  ),
  review(
    'rv-8',
    'tr-x2',
    'u-hunza',
    'u-indus',
    5,
    'Very fast for a bank transfer.',
    2
  ),
  review(
    'rv-9',
    'tr-x3',
    'u-clifton',
    'u-indus',
    5,
    'Professional and responsive.',
    7
  ),
  review(
    'rv-10',
    'tr-x4',
    'u-mehran',
    'u-indus',
    4,
    'Release took about twenty minutes at peak time.',
    15
  ),
  review(
    'rv-11',
    'tr-x5',
    'u-margalla',
    'u-karakoram',
    5,
    'Handled a large order without any back and forth.',
    10
  ),
  review('rv-12', 'tr-x6', 'u-hunza', 'u-ravi', 5, 'Easy wallet transfer.', 5),
  review(
    'rv-13',
    'tr-x7',
    'u-clifton',
    'u-ravi',
    4,
    'Only online in the evening, as stated.',
    18
  ),
  review(
    'rv-14',
    'tr-x8',
    'u-ravi',
    'u-margalla',
    5,
    'Ideal for a small first trade.',
    6
  ),
  review(
    'rv-15',
    'tr-x9',
    'u-anarkali',
    'u-clifton',
    5,
    'Released first thing in the morning as promised.',
    8
  ),
  review(
    'rv-16',
    'tr-x10',
    'u-indus',
    'u-anarkali',
    5,
    'Payment arrived well inside the window.',
    11
  ),
  review(
    'rv-17',
    'tr-x11',
    'u-ravi',
    'u-hunza',
    5,
    'New seller, no issues at all.',
    3
  ),
  review(
    'rv-18',
    'tr-x12',
    'u-karakoram',
    'u-mehran',
    5,
    'Reliable for Raast.',
    14
  ),
  review('rv-19', 'tr-x13', 'u-ravi', B, 5, 'Fast payer.', 1),
  review('rv-20', 'tr-x14', 'u-karakoram', B, 5, 'No problems.', 4),
]
