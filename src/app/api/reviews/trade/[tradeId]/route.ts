import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ tradeId: string }> }
) {
  try {
    const supabase = await createClient();
    const { tradeId } = await params;

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // First verify the user was a participant in this trade
    const { data: trade, error: tradeError } = await supabase
      .from('trades')
      .select('id, buyer_id, seller_id, status, amount, created_at')
      .eq('id', tradeId)
      .single();

    if (tradeError || !trade) {
      return NextResponse.json(
        { success: false, error: 'Trade not found' },
        { status: 404 }
      );
    }

    if (trade.buyer_id !== user.id && trade.seller_id !== user.id) {
      return NextResponse.json(
        { success: false, error: 'You can only view reviews for trades you participated in' },
        { status: 403 }
      );
    }

    // Fetch all reviews for this trade
    const { data: reviews, error } = await supabase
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
        )
      `)
      .eq('trade_id', tradeId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching trade reviews:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch reviews' },
        { status: 500 }
      );
    }

    // Organize reviews by reviewer/reviewee relationship
    const userReview = reviews?.find(r => r.reviewer_id === user.id); // Review given by current user
    const receivedReview = reviews?.find(r => r.reviewee_id === user.id); // Review received by current user
    const otherPartyId = trade.buyer_id === user.id ? trade.seller_id : trade.buyer_id;

    // Check if user can still leave a review
    const canReview = trade.status === 'released' && !userReview;

    return NextResponse.json({
      success: true,
      data: {
        trade: {
          id: trade.id,
          amount: trade.amount,
          status: trade.status,
          created_at: trade.created_at,
          buyer_id: trade.buyer_id,
          seller_id: trade.seller_id,
          user_role: trade.buyer_id === user.id ? 'buyer' : 'seller'
        },
        reviews: {
          given: userReview || null, // Review given by current user
          received: receivedReview || null, // Review received by current user
          all: reviews || []
        },
        canReview,
        otherPartyId
      }
    });

  } catch (error) {
    console.error('Error in GET /api/reviews/trade/[tradeId]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
