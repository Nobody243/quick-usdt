import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const SimpleReviewSchema = z.object({
  reviewee_id: z.string().uuid('Invalid user ID'),
  rating: z.number().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5'),
  comment: z.string().min(1, 'Comment is required').max(500, 'Comment must be less than 500 characters'),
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
    const { reviewee_id, rating, comment } = SimpleReviewSchema.parse(body);

    // Check if user is trying to review themselves
    if (user.id === reviewee_id) {
      return NextResponse.json(
        { success: false, error: 'Cannot review yourself' },
        { status: 400 }
      );
    }

    // Check if reviewee exists and is a seller (has KYC verified)
    const { data: reviewee, error: revieweeError } = await supabase
      .from('user_profiles')
      .select('id, full_name, role, kyc_verified')
      .eq('id', reviewee_id)
      .single();

    if (revieweeError || !reviewee) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    if (reviewee.role !== 'seller' || !reviewee.kyc_verified) {
      return NextResponse.json(
        { success: false, error: 'You can only review verified sellers' },
        { status: 400 }
      );
    }

    // Check if user already reviewed this seller (one review per buyer-seller pair)
    const { data: existingReview } = await supabase
      .from('reviews')
      .select('id')
      .eq('reviewer_id', user.id)
      .eq('reviewee_id', reviewee_id)
      .single();

    if (existingReview) {
      return NextResponse.json(
        { success: false, error: 'You have already reviewed this seller' },
        { status: 400 }
      );
    }

    // Create simple review
    const { data: review, error } = await supabase
      .from('reviews')
      .insert({
        reviewer_id: user.id,
        reviewee_id,
        rating,
        comment,
        review_type: 'seller', // Simple P2P platform: buyers review sellers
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

    // Update seller's rating
    await updateSellerRating(supabase, reviewee_id);

    return NextResponse.json({
      success: true,
      data: review,
      message: 'Review submitted successfully'
    });

  } catch (error) {
    console.error('Error in POST /api/reviews/simple:', error);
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

// Helper function to update seller's average rating
async function updateSellerRating(supabase: any, seller_id: string) {
  try {
    // Calculate new average rating for the seller
    const { data: ratingData } = await supabase
      .from('reviews')
      .select('rating')
      .eq('reviewee_id', seller_id)
      .eq('review_type', 'seller');

    if (ratingData && ratingData.length > 0) {
      const totalRating = ratingData.reduce((sum: number, review: any) => sum + review.rating, 0);
      const averageRating = totalRating / ratingData.length;

      // Update seller profile with new rating
      await supabase
        .from('user_profiles')
        .update({ 
          rating: parseFloat(averageRating.toFixed(1)),
          total_reviews: ratingData.length
        })
        .eq('id', seller_id);

      console.log(`Updated seller rating for ${seller_id}: ${averageRating.toFixed(1)} (${ratingData.length} reviews)`);
    }
  } catch (error) {
    console.error('Error updating seller rating:', error);
  }
}
