import { supabase } from '../supabase/client'

export class UserService {
  // Get a user row by user ID from the `users` table
  static async getUser(userId: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) {
      throw new Error(`Failed to fetch user: ${error.message}`)
    }

    return data
  }

  // Get aggregated user statistics
  static async getUserStats(userId: string) {
    const userPromise = this.getUser(userId)

    const transactionsPromise = supabase
      .from('transactions')
      .select('id', { count: 'exact' })
      .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
      .eq('status', 'completed')

    const reviewsPromise = supabase
      .from('reviews')
      .select('rating')
      .eq('reviewee_id', userId)

    const activeAdsPromise = supabase
      .from('ads')
      .select('id', { count: 'exact' })
      .eq('user_id', userId)

    const [
      user,
      { count: completedTrades },
      { data: reviews },
      { count: activeAds }
    ] = await Promise.all([
      userPromise,
      transactionsPromise,
      reviewsPromise,
      activeAdsPromise
    ])

    const averageRating = reviews && reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0

    return {
      user,
      completedTrades: completedTrades || 0,
      totalReviews: reviews?.length || 0,
      averageRating: Number(averageRating.toFixed(1)),
      activeAds: activeAds || 0,
    }
  }

  // List users
  static async listUsers(limit?: number, offset?: number) {
    let query = supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })

    if (limit) query = query.limit(limit)
    if (offset) query = query.range(offset, offset + (limit || 10) - 1)

    const { data, error } = await query
    if (error) throw new Error(`Failed to fetch users: ${error.message}`)
    return data
  }

  static async searchUsersByUsername(username: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .ilike('username', `%${username}%`)
      .limit(10)

    if (error) throw new Error(`Failed to search users: ${error.message}`)
    return data
  }
}
