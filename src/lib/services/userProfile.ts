import { supabase } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

export interface UserProfile {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
  phone?: string
  country?: string
  bio?: string
  verified?: boolean
  created_at: string
  updated_at: string
  // Trading-specific fields
  total_trades?: number
  successful_trades?: number
  rating?: number
  preferred_payment_methods?: string[]
  trading_since?: string
  is_premium?: boolean
}

export interface UpdateUserProfileData {
  full_name?: string
  phone?: string
  country?: string
  bio?: string
  preferred_payment_methods?: string[]
  avatar_url?: string
}

export class UserProfileService {
  /**
   * Create user profile when user signs up
   */
  static async createUserProfile(user: User, additionalData?: Partial<UserProfile>) {
    try {
      const profileData = {
        id: user.id,
        email: user.email!,
        full_name: user.user_metadata?.full_name || user.user_metadata?.name || '',
        avatar_url: user.user_metadata?.avatar_url || null,
        phone: user.user_metadata?.phone || null,
        country: null,
        bio: null,
        verified: false,
        total_trades: 0,
        successful_trades: 0,
        rating: 5.0,
        preferred_payment_methods: [],
        trading_since: new Date().toISOString(),
        is_premium: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...additionalData
      }

      const { data, error } = await supabase
        .from('user_profiles')
        .insert([profileData])
        .select()
        .single()

      if (error) {
        console.error('Error creating user profile:', error)
        throw new Error(`Failed to create user profile: ${error.message}`)
      }

      return data as UserProfile
    } catch (error) {
      console.error('Error in createUserProfile:', error)
      throw error
    }
  }

  /**
   * Get user profile by user ID
   */
  static async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          // Profile doesn't exist
          return null
        }
        throw new Error(`Failed to get user profile: ${error.message}`)
      }

      return data as UserProfile
    } catch (error) {
      console.error('Error in getUserProfile:', error)
      throw error
    }
  }

  /**
   * Get current user's profile
   */
  static async getCurrentUserProfile(): Promise<UserProfile | null> {
    try {
      const response = await fetch('/api/profile', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('User not authenticated')
        }
        throw new Error('Failed to fetch profile')
      }

      const result = await response.json()
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch profile')
      }

      return result.data as UserProfile
    } catch (error) {
      console.error('Error in getCurrentUserProfile:', error)
      throw error
    }
  }

  /**
   * Update user profile
   */
  static async updateUserProfile(userId: string, updates: UpdateUserProfileData): Promise<UserProfile> {
    try {
      const updateData = {
        ...updates,
        updated_at: new Date().toISOString()
      }

      const { data, error } = await supabase
        .from('user_profiles')
        .update(updateData)
        .eq('id', userId)
        .select()
        .single()

      if (error) {
        throw new Error(`Failed to update user profile: ${error.message}`)
      }

      return data as UserProfile
    } catch (error) {
      console.error('Error in updateUserProfile:', error)
      throw error
    }
  }

  /**
   * Update current user's profile
   */
  static async updateCurrentUserProfile(updates: UpdateUserProfileData): Promise<UserProfile> {
    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      })

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('User not authenticated')
        }
        if (response.status === 400) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Invalid input data')
        }
        throw new Error('Failed to update profile')
      }

      const result = await response.json()
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to update profile')
      }

      return result.data as UserProfile
    } catch (error) {
      console.error('Error in updateCurrentUserProfile:', error)
      throw error
    }
  }

  /**
   * Delete user profile (soft delete by marking as inactive)
   */
  static async deleteUserProfile(userId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({ 
          deleted_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)

      if (error) {
        throw new Error(`Failed to delete user profile: ${error.message}`)
      }

      return true
    } catch (error) {
      console.error('Error in deleteUserProfile:', error)
      throw error
    }
  }

  /**
   * Get user's trading statistics
   */
  static async getUserTradingStats(userId: string) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('total_trades, successful_trades, rating, trading_since, is_premium')
        .eq('id', userId)
        .single()

      if (error) {
        throw new Error(`Failed to get user trading stats: ${error.message}`)
      }

      const successRate = data.total_trades > 0 
        ? Math.round((data.successful_trades / data.total_trades) * 100)
        : 0

      return {
        ...data,
        success_rate: successRate,
        experience_years: Math.floor(
          (new Date().getTime() - new Date(data.trading_since).getTime()) / (1000 * 60 * 60 * 24 * 365)
        )
      }
    } catch (error) {
      console.error('Error in getUserTradingStats:', error)
      throw error
    }
  }

  /**
   * Update user's trading statistics after a trade
   */
  static async updateTradingStats(userId: string, tradeSuccessful: boolean) {
    try {
      // Get current stats
      const profile = await this.getUserProfile(userId)
      if (!profile) {
        throw new Error('User profile not found')
      }

      const newTotalTrades = (profile.total_trades || 0) + 1
      const newSuccessfulTrades = tradeSuccessful 
        ? (profile.successful_trades || 0) + 1 
        : (profile.successful_trades || 0)

      const successRate = newTotalTrades > 0 ? newSuccessfulTrades / newTotalTrades : 0
      const newRating = Math.max(1, Math.min(5, 1 + (successRate * 4))) // Scale 1-5 based on success rate

      const { data, error } = await supabase
        .from('user_profiles')
        .update({
          total_trades: newTotalTrades,
          successful_trades: newSuccessfulTrades,
          rating: Number(newRating.toFixed(1)),
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select()
        .single()

      if (error) {
        throw new Error(`Failed to update trading stats: ${error.message}`)
      }

      return data as UserProfile
    } catch (error) {
      console.error('Error in updateTradingStats:', error)
      throw error
    }
  }

  /**
   * Search users by name or email (for admin purposes)
   */
  static async searchUsers(query: string, limit: number = 20) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('id, email, full_name, avatar_url, rating, total_trades, created_at')
        .or(`full_name.ilike.%${query}%,email.ilike.%${query}%`)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) {
        throw new Error(`Failed to search users: ${error.message}`)
      }

      return data as Partial<UserProfile>[]
    } catch (error) {
      console.error('Error in searchUsers:', error)
      throw error
    }
  }

  /**
   * Get top traders by rating
   */
  static async getTopTraders(limit: number = 10) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('id, full_name, avatar_url, rating, total_trades, successful_trades')
        .gte('total_trades', 1) // Only users with at least 1 trade
        .is('deleted_at', null)
        .order('rating', { ascending: false })
        .order('total_trades', { ascending: false })
        .limit(limit)

      if (error) {
        throw new Error(`Failed to get top traders: ${error.message}`)
      }

      return data as Partial<UserProfile>[]
    } catch (error) {
      console.error('Error in getTopTraders:', error)
      throw error
    }
  }
}
