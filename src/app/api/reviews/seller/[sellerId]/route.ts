import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ sellerId: string }> }
) {
  try {
    const supabase = await createClient();
    const { sellerId } = await params;
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');
    const review_type = searchParams.get('review_type'); // 'buyer' or 'seller'

    // Fetch reviews for specific user (reviewee)
    let query = supabase
      .from('reviews')
      .select(`
        *,
        reviewer:user_profiles!reviews_reviewer_id_fkey (
          id,
          full_name,
          avatar_url
        ),
        reviewee:user_profiles!reviews_reviewee_id_fkey (
          id,
          full_name,
          avatar_url
        ),
        trade:trades (
          id,
          amount,
          status,
          created_at
        )
      `)
      .eq('reviewee_id', sellerId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    // Filter by review type if specified
    if (review_type && ['buyer', 'seller'].includes(review_type)) {
      query = query.eq('review_type', review_type);
    }

    const { data: reviews, error } = await query;

    if (error) {
      console.error('Error fetching user reviews:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch reviews' },
        { status: 500 }
      );
    }

    // Get total count for pagination
    let countQuery = supabase
      .from('reviews')
      .select('*', { count: 'exact', head: true })
      .eq('reviewee_id', sellerId);

    if (review_type && ['buyer', 'seller'].includes(review_type)) {
      countQuery = countQuery.eq('review_type', review_type);
    }

    const { count } = await countQuery;

    // Calculate rating statistics
    const { data: ratingStats } = await supabase
      .from('reviews')
      .select('rating')
      .eq('reviewee_id', sellerId);

    let averageRating = 0;
    let ratingDistribution = [0, 0, 0, 0, 0]; // 1-5 stars

    if (ratingStats && ratingStats.length > 0) {
      const totalRating = ratingStats.reduce((sum: number, review: any) => sum + review.rating, 0);
      averageRating = parseFloat((totalRating / ratingStats.length).toFixed(1));
      
      // Calculate distribution
      ratingStats.forEach((review: any) => {
        if (review.rating >= 1 && review.rating <= 5) {
          ratingDistribution[review.rating - 1]++;
        }
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        reviews: reviews || [],
        total: count || 0,
        limit,
        offset,
        hasMore: (count || 0) > offset + limit,
        statistics: {
          averageRating,
          totalReviews: ratingStats?.length || 0,
          ratingDistribution,
        }
      }
    });

  } catch (error) {
    console.error('Error in GET /api/reviews/seller/[sellerId]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
