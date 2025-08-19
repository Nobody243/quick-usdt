import { supabase } from '../supabase/client'
import { CreateAdForm } from '@/types'

export class AdsService {
  // Get all ads with user information
  static async getAds(filters?: {
    type?: 'buy' | 'sell'
    userId?: string
    limit?: number
    offset?: number
  }) {
    let query = supabase
      .from('ads')
      .select(`
        *,
        user:users!inner (id, username, avatar_url)
      `)
      .order('is_sponsored', { ascending: false })
      .order('created_at', { ascending: false })

    if (filters?.type) {
      query = query.eq('type', filters.type)
    }

    if (filters?.userId) {
      query = query.eq('user_id', filters.userId)
    }

    if (filters?.limit) {
      query = query.limit(filters.limit)
    }

    if (filters?.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1)
    }

    const { data, error } = await query

    if (error) {
      throw new Error(`Failed to fetch ads: ${error.message}`)
    }

    return data
  }

  // Get a single ad by ID
  static async getAdById(id: string) {
    const { data, error } = await supabase
      .from('ads')
      .select(`
        *,
        user:users!inner (id, username, avatar_url)
      `)
      .eq('id', id)
      .single()

    if (error) {
      throw new Error(`Failed to fetch ad: ${error.message}`)
    }

    return data
  }

  // Create a new ad
  static async createAd(adData: CreateAdForm) {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      throw new Error('User must be authenticated to create an ad')
    }

    const { data, error } = await supabase
      .from('ads')
      .insert({
        user_id: user.id,
        title: adData.title,
        description: adData.description,
        type: adData.type,
        amount: adData.amount,
        price_usdt: adData.price_usdt,
        payment_methods: adData.payment_methods,
        is_sponsored: adData.is_sponsored || false,
      })
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to create ad: ${error.message}`)
    }

    return data
  }

  // Update an ad
  static async updateAd(id: string, adData: Partial<CreateAdForm>) {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      throw new Error('User must be authenticated to update an ad')
    }

    const { data, error } = await supabase
      .from('ads')
      .update({
        title: adData.title,
        description: adData.description,
        type: adData.type,
        amount: adData.amount,
        price_usdt: adData.price_usdt,
        payment_methods: adData.payment_methods,
        is_sponsored: adData.is_sponsored,
      })
      .eq('id', id)
      .eq('user_id', user.id) // Ensure user can only update their own ads
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to update ad: ${error.message}`)
    }

    return data
  }

  // Delete an ad
  static async deleteAd(id: string) {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      throw new Error('User must be authenticated to delete an ad')
    }

    const { error } = await supabase
      .from('ads')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id) // Ensure user can only delete their own ads

    if (error) {
      throw new Error(`Failed to delete ad: ${error.message}`)
    }

    return true
  }

  // Get user's ads
  static async getUserAds(userId?: string) {
    const { data: { user } } = await supabase.auth.getUser()
    const targetUserId = userId || user?.id
    
    if (!targetUserId) {
      throw new Error('User ID is required')
    }

    const { data, error } = await supabase
      .from('ads')
      .select('*')
      .eq('user_id', targetUserId)
      .order('created_at', { ascending: false })

    if (error) {
      throw new Error(`Failed to fetch user ads: ${error.message}`)
    }

    return data
  }
}
