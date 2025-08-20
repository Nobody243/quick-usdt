import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const CreateReviewSchema = z.object({
  seller_id: z.string().uuid(),
  rating: z.number().min(1).max(5),
  comment: z.string().min(1).max(500),
  trade_id: z.string().uuid().optional(),
  ad_id: z.string().uuid().optional(),
});

export async function POST(request: Request) {
  try {
    const supabase = createClient();
    
    // Get current user
    const { data: { user }, error: authError } = await (await supabase).auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { seller_id, rating, comment, trade_id, ad_id } = CreateReviewSchema.parse(body);

    // Check if user is trying to review themselves
    if (user.id === seller_id) {
      return NextResponse.json(
        { success: false, error: 'Cannot review yourself' },
        { status: 400 }
      );
    }

    // Check if user already reviewed this seller
    const { data: existingReview } = await (await supabase)
      .from('reviews')
      .select('id')
      .eq('reviewer_id', user.id)
      .eq('seller_id', seller_id)
      .single();

    if (existingReview) {
      return NextResponse.json(
        { success: false, error: 'You have already reviewed this seller' },
        { status: 400 }
      );
    }

    // Create review
    const { data: review, error } = await (await supabase)
      .from('reviews')
      .insert({
        reviewer_id: user.id,
        seller_id,
        rating,
        comment,
        trade_id,
        ad_id,
      })
      .select(`
        *,
        reviewer:user_profiles!reviews_reviewer_id_fkey (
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

    // Update seller's rating
    await updateSellerRating(supabase, seller_id);

    return NextResponse.json({
      success: true,
      data: review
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
    const seller_id = searchParams.get('seller_id') || searchParams.get('sellerId');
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
        seller:user_profiles!reviews_seller_id_fkey (
          id,
          full_name,
          avatar_url
        )
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (seller_id) {
      query = query.eq('seller_id', seller_id);
    }

    const { data: reviews, error } = await query;

    if (error) {
      console.error('Error fetching reviews:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch reviews' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: reviews || []
    });

  } catch (error) {
    console.error('Error in GET /api/reviews:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Helper function to update seller's average rating
async function updateSellerRating(supabase: any, seller_id: string) {
  try {
    // Calculate new average rating
    const { data: ratingData } = await supabase
      .from('reviews')
      .select('rating')
      .eq('seller_id', seller_id);

    if (ratingData && ratingData.length > 0) {
      const totalRating = ratingData.reduce((sum: number, review: any) => sum + review.rating, 0);
      const averageRating = totalRating / ratingData.length;

      // Update user profile with new rating
      await supabase
        .from('user_profiles')
        .update({ rating: parseFloat(averageRating.toFixed(1)) })
        .eq('id', seller_id);
    }
  } catch (error) {
    console.error('Error updating seller rating:', error);
  }
}
