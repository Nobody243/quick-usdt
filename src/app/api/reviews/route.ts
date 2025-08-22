import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const CreateReviewSchema = z.object({
  reviewee_id: z.string().uuid('Invalid user ID'), // Person being reviewed
  rating: z.number().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5'),
  comment: z.string().min(1, 'Comment is required').max(500, 'Comment must be less than 500 characters'),
  trade_id: z.string().uuid('Invalid trade ID').optional(),
  ad_id: z.string().uuid('Invalid ad ID').optional(),
  review_type: z.enum(['buyer', 'seller'], {
    message: 'Review type must be either "buyer" or "seller"'
  }).optional(),
});

export async function POST(request: Request) {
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

    const body = await request.json();
    const { reviewee_id, rating, comment, trade_id, ad_id, review_type } = CreateReviewSchema.parse(body);

    // Check if user is trying to review themselves
    if (user.id === reviewee_id) {
      return NextResponse.json(
        { success: false, error: 'Cannot review yourself' },
        { status: 400 }
      );
    }

    // If trade_id is provided, verify the trade exists and user was a participant
    if (trade_id) {
      const { data: trade, error: tradeError } = await supabase
        .from('trades')
        .select('id, buyer_id, seller_id, status')
        .eq('id', trade_id)
        .single();

      if (tradeError || !trade) {
        return NextResponse.json(
          { success: false, error: 'Trade not found' },
          { status: 404 }
        );
      }

      // Verify user was a participant in the trade
      if (trade.buyer_id !== user.id && trade.seller_id !== user.id) {
        return NextResponse.json(
          { success: false, error: 'You can only review users from trades you participated in' },
          { status: 403 }
        );
      }

      // Verify the reviewee was the other participant
      if (trade.buyer_id !== reviewee_id && trade.seller_id !== reviewee_id) {
        return NextResponse.json(
          { success: false, error: 'You can only review the other participant in this trade' },
          { status: 403 }
        );
      }

      // Verify trade is completed
      if (trade.status !== 'released') {
        return NextResponse.json(
          { success: false, error: 'You can only review after the trade is completed' },
          { status: 400 }
        );
      }
    }

    // Check if user already reviewed this person for this trade
    let reviewQuery = supabase
      .from('reviews')
      .select('id')
      .eq('reviewer_id', user.id)
      .eq('reviewee_id', reviewee_id);

    if (trade_id) {
      reviewQuery = reviewQuery.eq('trade_id', trade_id);
    }

    const { data: existingReview } = await reviewQuery.single();

    if (existingReview) {
      return NextResponse.json(
        { success: false, error: 'You have already reviewed this user for this trade' },
        { status: 400 }
      );
    }

    // Create review
    const { data: review, error } = await supabase
      .from('reviews')
      .insert({
        reviewer_id: user.id,
        reviewee_id,
        rating,
        comment,
        trade_id,
        ad_id,
        review_type,
      })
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
        )
      `)
      .single();

    if (error) {
      console.error('Error creating review:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to create review' },
        { status: 500 }
      );
    }

    // Update reviewee's rating
    await updateUserRating(supabase, reviewee_id);

    return NextResponse.json({
      success: true,
      data: review,
      message: 'Review created successfully'
    });

  } catch (error) {
    console.error('Error in POST /api/reviews:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    
    // Support both reviewee_id and legacy seller_id parameter names
    const reviewee_id = searchParams.get('reviewee_id') || searchParams.get('seller_id') || searchParams.get('user_id');
    const reviewer_id = searchParams.get('reviewer_id');
    const trade_id = searchParams.get('trade_id');
    const review_type = searchParams.get('review_type'); // 'buyer' or 'seller'
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');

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
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    // Apply filters
    if (reviewee_id) {
      query = query.eq('reviewee_id', reviewee_id);
    }

    if (reviewer_id) {
      query = query.eq('reviewer_id', reviewer_id);
    }

    if (trade_id) {
      query = query.eq('trade_id', trade_id);
    }

    if (review_type && ['buyer', 'seller'].includes(review_type)) {
      query = query.eq('review_type', review_type);
    }

    const { data: reviews, error } = await query;

    if (error) {
      console.error('Error fetching reviews:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch reviews' },
        { status: 500 }
      );
    }

    // Get total count for pagination
    let countQuery = supabase
      .from('reviews')
      .select('*', { count: 'exact', head: true });

    if (reviewee_id) {
      countQuery = countQuery.eq('reviewee_id', reviewee_id);
    }
    if (reviewer_id) {
      countQuery = countQuery.eq('reviewer_id', reviewer_id);
    }
    if (trade_id) {
      countQuery = countQuery.eq('trade_id', trade_id);
    }
    if (review_type && ['buyer', 'seller'].includes(review_type)) {
      countQuery = countQuery.eq('review_type', review_type);
    }

    const { count } = await countQuery;

    return NextResponse.json({
      success: true,
      data: {
        reviews: reviews || [],
        total: count || 0,
        limit,
        offset,
        hasMore: (count || 0) > offset + limit
      }
    });

  } catch (error) {
    console.error('Error in GET /api/reviews:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Helper function to update user's average rating
async function updateUserRating(supabase: any, user_id: string) {
  try {
    // Calculate new average rating
    const { data: ratingData } = await supabase
      .from('reviews')
      .select('rating')
      .eq('reviewee_id', user_id);

    if (ratingData && ratingData.length > 0) {
      const totalRating = ratingData.reduce((sum: number, review: any) => sum + review.rating, 0);
      const averageRating = totalRating / ratingData.length;

      // Update user profile with new rating
      await supabase
        .from('user_profiles')
        .update({ 
          rating: parseFloat(averageRating.toFixed(1))
        })
        .eq('id', user_id);

      console.log(`Updated rating for user ${user_id}: ${averageRating.toFixed(1)}`);
    }
  } catch (error) {
    console.error('Error updating user rating:', error);
  }
}
