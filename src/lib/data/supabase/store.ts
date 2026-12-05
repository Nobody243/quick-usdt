import 'server-only'

import type { PostgrestError } from '@supabase/supabase-js'

import { createClient } from '@/lib/supabase/server'
import { filterAndSortAds } from '../rules'
import {
  DataError,
  type Ad,
  type AdWithAdvertiser,
  type DataStore,
  type KycSubmission,
  type KycSubmissionWithUser,
  type Profile,
  type Review,
  type SessionUser,
  type Trade,
  type TradeDetail,
} from '../types'

const PROFILE_COLUMNS =
  'id, username, full_name, bio, city, role, kyc_status, completed_trades, rating, review_count, created_at'
const AD_WITH_ADVERTISER = `*, advertiser:profiles!ads_user_id_fkey(${PROFILE_COLUMNS})`
const TRADE_WITH_PARTIES = `*, buyer:profiles!trades_buyer_id_fkey(${PROFILE_COLUMNS}), seller:profiles!trades_seller_id_fkey(${PROFILE_COLUMNS})`

type Row = Record<string, unknown>

/**
 * Database functions raise exceptions with user-facing messages using
 * SQLSTATE P0001; anything else is logged and replaced by a generic message
 * so internals are never leaked to the browser.
 */
function fail(error: PostgrestError, fallback: string): never {
  if (error.code === 'P0001') throw new DataError('invalid', error.message)
  if (error.code === '42501') {
    throw new DataError('forbidden', 'You are not allowed to do that.')
  }
  if (error.code === '23505') {
    throw new DataError('invalid', 'That already exists.')
  }
  console.error('[supabase]', error.code, error.message)
  throw new DataError('unknown', fallback)
}

function toProfile(row: Row): Profile {
  return {
    ...(row as unknown as Profile),
    rating: Number(row.rating ?? 0),
    completed_trades: Number(row.completed_trades ?? 0),
    review_count: Number(row.review_count ?? 0),
  }
}

function toAd(row: Row): Ad {
  return {
    ...(row as unknown as Ad),
    price: Number(row.price),
    amount: Number(row.amount),
    min_order: Number(row.min_order),
    max_order: Number(row.max_order),
  }
}

function toAdWithAdvertiser(row: Row): AdWithAdvertiser {
  return { ...toAd(row), advertiser: toProfile(row.advertiser as Row) }
}

function toTrade(row: Row): Trade {
  return {
    ...(row as unknown as Trade),
    amount: Number(row.amount),
    price: Number(row.price),
  }
}

async function requireUserId() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new DataError('unauthenticated', 'Please sign in first.')
  return { supabase, userId: user.id }
}

export const supabaseStore: DataStore = {
  mode: 'supabase',

  async getSessionUser(): Promise<SessionUser | null> {
    const supabase = await createClient()
    // getUser() revalidates the token with Supabase Auth; getSession() alone
    // would trust whatever is in the cookie.
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return null
    const { data } = await supabase
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .eq('id', user.id)
      .maybeSingle()
    if (!data) return null
    return { ...toProfile(data), email: user.email ?? null }
  },

  async listAds(filters = {}) {
    const supabase = await createClient()
    let query = supabase
      .from('ads')
      .select(AD_WITH_ADVERTISER)
      .eq('status', 'active')
      .gt('amount', 0)
      .limit(200)
    if (filters.type) query = query.eq('type', filters.type)
    if (filters.paymentMethod) {
      query = query.contains('payment_methods', [filters.paymentMethod])
    }
    const { data, error } = await query
    if (error) fail(error, 'Could not load offers.')
    return filterAndSortAds((data ?? []).map(toAdWithAdvertiser), filters)
  },

  async getAd(id) {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('ads')
      .select(AD_WITH_ADVERTISER)
      .eq('id', id)
      .maybeSingle()
    // 22P02: the id in the URL is not a valid uuid.
    if (error && error.code !== '22P02')
      fail(error, 'Could not load the offer.')
    return data ? toAdWithAdvertiser(data) : null
  },

  async listAdsByUser(userId) {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('ads')
      .select(AD_WITH_ADVERTISER)
      .eq('user_id', userId)
      .eq('status', 'active')
    if (error && error.code !== '22P02') fail(error, 'Could not load offers.')
    return filterAndSortAds((data ?? []).map(toAdWithAdvertiser))
  },

  async listMyAds() {
    const { supabase, userId } = await requireUserId()
    const { data, error } = await supabase
      .from('ads')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    if (error) fail(error, 'Could not load your offers.')
    return (data ?? []).map(toAd)
  },

  async createAd(input) {
    const { supabase, userId } = await requireUserId()
    const { data, error } = await supabase
      .from('ads')
      .insert({ ...input, user_id: userId })
      .select()
      .single()
    if (error) fail(error, 'Could not create the offer.')
    return toAd(data)
  },

  async updateAd(id, input) {
    const { supabase, userId } = await requireUserId()
    const { data, error } = await supabase
      .from('ads')
      .update(input)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .maybeSingle()
    if (error) fail(error, 'Could not update the offer.')
    if (!data) throw new DataError('not_found', 'Offer not found.')
    return toAd(data)
  },

  async setAdStatus(id, status) {
    const { supabase, userId } = await requireUserId()
    const { error } = await supabase
      .from('ads')
      .update({ status })
      .eq('id', id)
      .eq('user_id', userId)
    if (error) fail(error, 'Could not update the offer.')
  },

  async deleteAd(id) {
    const { supabase, userId } = await requireUserId()
    const { error } = await supabase
      .from('ads')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
    if (error) fail(error, 'Could not delete the offer.')
  },

  async getProfile(id) {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .eq('id', id)
      .maybeSingle()
    if (error && error.code !== '22P02') fail(error, 'Could not load profile.')
    return data ? toProfile(data) : null
  },

  async updateProfile(input) {
    const { supabase, userId } = await requireUserId()
    const { error } = await supabase
      .from('profiles')
      .update(input)
      .eq('id', userId)
    if (error) fail(error, 'Could not save your profile.')
  },

  async listMyTrades() {
    const { supabase, userId } = await requireUserId()
    const [trades, reviews] = await Promise.all([
      supabase
        .from('trades')
        .select(TRADE_WITH_PARTIES)
        .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
        .order('created_at', { ascending: false })
        .limit(200),
      supabase.from('reviews').select('trade_id').eq('reviewer_id', userId),
    ])
    if (trades.error) fail(trades.error, 'Could not load your trades.')
    const reviewed = new Set((reviews.data ?? []).map((r) => r.trade_id))
    return (trades.data ?? []).map((row): TradeDetail => ({
      ...toTrade(row),
      buyer: toProfile(row.buyer as Row),
      seller: toProfile(row.seller as Row),
      reviewed_by_me: reviewed.has(row.id),
    }))
  },

  async getTrade(id) {
    const { supabase, userId } = await requireUserId()
    // RLS only returns trades the user participates in.
    const { data, error } = await supabase
      .from('trades')
      .select(TRADE_WITH_PARTIES)
      .eq('id', id)
      .maybeSingle()
    if (error && error.code !== '22P02')
      fail(error, 'Could not load the trade.')
    if (!data) return null
    const { count } = await supabase
      .from('reviews')
      .select('id', { count: 'exact', head: true })
      .eq('trade_id', id)
      .eq('reviewer_id', userId)
    return {
      ...toTrade(data),
      buyer: toProfile(data.buyer as Row),
      seller: toProfile(data.seller as Row),
      reviewed_by_me: (count ?? 0) > 0,
    }
  },

  async openTrade(input) {
    const { supabase } = await requireUserId()
    const { data, error } = await supabase.rpc('open_trade', {
      p_ad_id: input.adId,
      p_amount: input.amount,
      p_payment_method: input.paymentMethod,
    })
    if (error) fail(error, 'Could not open the trade.')
    return toTrade(data as Row)
  },

  async advanceTrade(id, action) {
    const { supabase } = await requireUserId()
    const { data, error } = await supabase.rpc('advance_trade', {
      p_trade_id: id,
      p_action: action,
    })
    if (error) fail(error, 'Could not update the trade.')
    return toTrade(data as Row)
  },

  async listReviewsFor(profileId) {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('reviews')
      .select('*, reviewer:profiles!reviews_reviewer_id_fkey(id, username)')
      .eq('reviewee_id', profileId)
      .order('created_at', { ascending: false })
      .limit(50)
    if (error && error.code !== '22P02') fail(error, 'Could not load reviews.')
    return (data ?? []) as unknown as Review[]
  },

  async createReview(input) {
    const { supabase } = await requireUserId()
    const { error } = await supabase.rpc('submit_review', {
      p_trade_id: input.tradeId,
      p_rating: input.rating,
      p_comment: input.comment,
    })
    if (error) fail(error, 'Could not submit the review.')
  },

  async getMyKyc() {
    const { supabase, userId } = await requireUserId()
    const { data, error } = await supabase
      .from('kyc_submissions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (error) fail(error, 'Could not load your verification status.')
    return (data as KycSubmission | null) ?? null
  },

  async submitKyc(input) {
    const { supabase } = await requireUserId()
    const { error } = await supabase.rpc('submit_kyc', {
      p_full_name: input.full_name,
      p_id_number: input.id_number,
      p_phone: input.phone,
      p_address: input.address,
      p_city: input.city,
      p_country: input.country,
    })
    if (error) fail(error, 'Could not submit your verification.')
  },

  async listKycSubmissions() {
    const { supabase } = await requireUserId()
    // RLS returns other users' submissions only to admins.
    const { data, error } = await supabase
      .from('kyc_submissions')
      .select('*, user:profiles!kyc_submissions_user_id_fkey(id, username)')
      .order('created_at', { ascending: false })
      .limit(100)
    if (error) fail(error, 'Could not load submissions.')
    return (data ?? []) as unknown as KycSubmissionWithUser[]
  },

  async reviewKyc(id, approve, reason) {
    const { supabase } = await requireUserId()
    const { error } = await supabase.rpc('review_kyc', {
      p_submission_id: id,
      p_approve: approve,
      p_reason: reason,
    })
    if (error) fail(error, 'Could not record the decision.')
  },
}
