import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const UpdateReviewSchema = z.object({
  rating: z.number().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5').optional(),
  comment: z.string().min(1, 'Comment is required').max(500, 'Comment must be less than 500 characters').optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ reviewId: string }> }
) {
  try {
    const supabase = await createClient();
    const { reviewId } = await params;

    const { data: review, error } = await supabase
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
      .eq('id', reviewId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Review not found' },
          { status: 404 }
        );
      }
      console.error('Error fetching review:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch review' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: review
    });

  } catch (error) {
    console.error('Error in GET /api/reviews/[reviewId]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ reviewId: string }> }
) {
  try {
    const supabase = await createClient();
    const { reviewId } = await params;

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const updateData = UpdateReviewSchema.parse(body);

    // Check if review exists and user owns it
    const { data: existingReview, error: fetchError } = await supabase
      .from('reviews')
      .select('id, reviewer_id, reviewee_id')
      .eq('id', reviewId)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Review not found' },
          { status: 404 }
        );
      }
      console.error('Error fetching review:', fetchError);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch review' },
        { status: 500 }
      );
    }

    if (existingReview.reviewer_id !== user.id) {
      return NextResponse.json(
        { success: false, error: 'You can only edit your own reviews' },
        { status: 403 }
      );
    }

    // Update review
    const { data: review, error } = await supabase
      .from('reviews')
      .update({
        ...updateData,
        updated_at: new Date().toISOString(),
      })
      .eq('id', reviewId)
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
      console.error('Error updating review:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to update review' },
        { status: 500 }
      );
    }

    // Update reviewee's rating if rating was changed
    if (updateData.rating !== undefined) {
      await updateUserRating(supabase, existingReview.reviewee_id);
    }

    return NextResponse.json({
      success: true,
      data: review,
      message: 'Review updated successfully'
    });

  } catch (error) {
    console.error('Error in PATCH /api/reviews/[reviewId]:', error);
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

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ reviewId: string }> }
) {
  try {
    const supabase = await createClient();
    const { reviewId } = await params;

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if review exists and user owns it
    const { data: existingReview, error: fetchError } = await supabase
      .from('reviews')
      .select('id, reviewer_id, reviewee_id')
      .eq('id', reviewId)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Review not found' },
          { status: 404 }
        );
      }
      console.error('Error fetching review:', fetchError);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch review' },
        { status: 500 }
      );
    }

    if (existingReview.reviewer_id !== user.id) {
      return NextResponse.json(
        { success: false, error: 'You can only delete your own reviews' },
        { status: 403 }
      );
    }

    // Delete review
    const { error } = await supabase
      .from('reviews')
      .delete()
      .eq('id', reviewId);

    if (error) {
      console.error('Error deleting review:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to delete review' },
        { status: 500 }
      );
    }

    // Update reviewee's rating after deletion
    await updateUserRating(supabase, existingReview.reviewee_id);

    return NextResponse.json({
      success: true,
      message: 'Review deleted successfully'
    });

  } catch (error) {
    console.error('Error in DELETE /api/reviews/[reviewId]:', error);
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
    } else {
      // If no reviews left, reset to default rating
      await supabase
        .from('user_profiles')
        .update({ rating: 5.0 })
        .eq('id', user_id);

      console.log(`Reset rating for user ${user_id} to default`);
    }
  } catch (error) {
    console.error('Error updating user rating:', error);
  }
}
