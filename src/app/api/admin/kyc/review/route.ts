import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';
import type { KYCReviewData, KYCReviewResponse } from '@/types/database';

const ReviewSchema = z.object({
  submission_id: z.string().uuid('Invalid submission ID'),
  status: z.enum(['approved', 'rejected', 'under_review'], {
    message: 'Status is required and must be approved, rejected, or under_review'
  }),
  review_notes: z.string().max(1000, 'Review notes too long').optional(),
  rejection_reason: z.string().max(500, 'Rejection reason too long').optional()
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    
    // Get current user and verify admin access
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user is admin
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile || profile.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const reviewData = ReviewSchema.parse(body);

    // Validate rejection reason if status is rejected
    if (reviewData.status === 'rejected' && !reviewData.rejection_reason) {
      return NextResponse.json(
        { success: false, error: 'Rejection reason is required when rejecting KYC' },
        { status: 400 }
      );
    }

    // Get the KYC submission
    const { data: submission, error: submissionError } = await supabase
      .from('kyc_submissions')
      .select('*')
      .eq('id', reviewData.submission_id)
      .single();

    if (submissionError || !submission) {
      return NextResponse.json(
        { success: false, error: 'KYC submission not found' },
        { status: 404 }
      );
    }

    // Update the KYC submission
    const { error: updateError } = await supabase
      .from('kyc_submissions')
      .update({
        status: reviewData.status,
        reviewed_at: new Date().toISOString(),
        reviewed_by: user.id,
        review_notes: reviewData.review_notes,
        rejection_reason: reviewData.rejection_reason
      })
      .eq('id', reviewData.submission_id);

    if (updateError) {
      console.error('Error updating KYC submission:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to update KYC submission' },
        { status: 500 }
      );
    }

    // Update user profile based on KYC decision
    if (reviewData.status === 'approved') {
      // Approve KYC and upgrade to seller
      const { error: profileUpdateError } = await supabase
        .from('user_profiles')
        .update({
          role: 'seller',
          kyc_status: 'verified',
          updated_at: new Date().toISOString()
        })
        .eq('user_id', submission.user_id);

      if (profileUpdateError) {
        console.error('Error updating user profile:', profileUpdateError);
        // Don't fail the request, but log the error
      }

      // Create notification for user
      const { error: notificationError } = await supabase
        .from('admin_notifications')
        .insert({
          type: 'kyc_approved',
          title: 'KYC Approved - User Upgraded to Seller',
          message: `${submission.full_name} has been approved and upgraded to seller status`,
          data: {
            user_id: submission.user_id,
            submission_id: reviewData.submission_id,
            reviewer_id: user.id,
            review_notes: reviewData.review_notes
          },
          created_at: new Date().toISOString()
        });

      if (notificationError) {
        console.error('Error creating notification:', notificationError);
      }

    } else if (reviewData.status === 'rejected') {
      // Update user profile KYC status to rejected
      const { error: profileUpdateError } = await supabase
        .from('user_profiles')
        .update({
          kyc_status: 'rejected',
          updated_at: new Date().toISOString()
        })
        .eq('user_id', submission.user_id);

      if (profileUpdateError) {
        console.error('Error updating user profile:', profileUpdateError);
      }

      // Create notification for user
      const { error: notificationError } = await supabase
        .from('admin_notifications')
        .insert({
          type: 'kyc_rejected',
          title: 'KYC Rejected',
          message: `${submission.full_name}'s KYC has been rejected: ${reviewData.rejection_reason}`,
          data: {
            user_id: submission.user_id,
            submission_id: reviewData.submission_id,
            reviewer_id: user.id,
            rejection_reason: reviewData.rejection_reason,
            review_notes: reviewData.review_notes
          },
          created_at: new Date().toISOString()
        });

      if (notificationError) {
        console.error('Error creating notification:', notificationError);
      }
    }

    // TODO: Send email notification to user about KYC decision
    // This would typically be done with an email service like SendGrid, Resend, etc.

    const response: KYCReviewResponse = {
      success: true,
      message: `KYC submission ${reviewData.status} successfully`,
      data: {
        submission_id: reviewData.submission_id,
        status: reviewData.status,
        reviewed_at: new Date().toISOString(),
        reviewed_by: user.id
      }
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error in POST /api/admin/kyc/review:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid review data', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
