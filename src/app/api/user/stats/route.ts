import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json(
        { success: false, error: 'Profile not found' },
        { status: 404 }
      );
    }

    // Initialize stats structure
    const stats = {
      buyer: {
        totalPurchases: 0,
        totalSpent: 0,
        activeOrders: 0,
        favoritesSellers: 0
      },
      seller: {
        totalSales: 0,
        totalEarned: 0,
        activeAds: 0,
        rating: 0,
        totalReviews: 0
      }
    };

    // Fetch buyer stats
    try {
      // Total purchases (completed orders as buyer)
      const { count: purchaseCount } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('buyer_id', user.id)
        .eq('status', 'completed');

      stats.buyer.totalPurchases = purchaseCount || 0;

      // Total spent
      const { data: completedOrders } = await supabase
        .from('orders')
        .select('amount')
        .eq('buyer_id', user.id)
        .eq('status', 'completed');

      stats.buyer.totalSpent = completedOrders?.reduce((sum, order) => sum + (order.amount || 0), 0) || 0;

      // Active orders as buyer
      const { count: activeOrdersCount } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('buyer_id', user.id)
        .in('status', ['pending', 'in_progress', 'payment_pending']);

      stats.buyer.activeOrders = activeOrdersCount || 0;

      // Favorite sellers count
      const { count: favoritesCount } = await supabase
        .from('user_favorites')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      stats.buyer.favoritesSellers = favoritesCount || 0;

    } catch (error) {
      console.error('Error fetching buyer stats:', error);
    }

    // Fetch seller stats (only if user is a seller)
    if (profile.role === 'seller' && profile.kyc_status === 'verified') {
      try {
        // Total sales
        const { count: salesCount } = await supabase
          .from('orders')
          .select('*', { count: 'exact', head: true })
          .eq('seller_id', user.id)
          .eq('status', 'completed');

        stats.seller.totalSales = salesCount || 0;

        // Total earned
        const { data: completedSales } = await supabase
          .from('orders')
          .select('amount')
          .eq('seller_id', user.id)
          .eq('status', 'completed');

        stats.seller.totalEarned = completedSales?.reduce((sum, order) => sum + (order.amount || 0), 0) || 0;

        // Active ads
        const { count: activeAdsCount } = await supabase
          .from('seller_ads')
          .select('*', { count: 'exact', head: true })
          .eq('seller_id', user.id)
          .eq('status', 'active');

        stats.seller.activeAds = activeAdsCount || 0;

        // Seller rating and reviews
        const { data: reviews } = await supabase
          .from('reviews')
          .select('rating')
          .eq('reviewee_id', user.id);

        if (reviews && reviews.length > 0) {
          const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
          stats.seller.rating = totalRating / reviews.length;
          stats.seller.totalReviews = reviews.length;
        }

      } catch (error) {
        console.error('Error fetching seller stats:', error);
      }
    }

    // Get additional profile information
    const profileData = {
      user_id: profile.user_id,
      role: profile.role,
      kyc_status: profile.kyc_status,
      full_name: profile.full_name,
      email: profile.email,
      phone: profile.phone,
      rating: profile.rating,
      total_trades: profile.total_trades,
      created_at: profile.created_at,
      updated_at: profile.updated_at
    };

    return NextResponse.json({
      success: true,
      data: stats,
      profile: profileData,
      message: 'User statistics retrieved successfully'
    });

  } catch (error) {
    console.error('Error in GET /api/user/stats:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
