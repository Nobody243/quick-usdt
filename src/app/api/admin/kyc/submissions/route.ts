import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { 
  KYCSubmission, 
  ReviewerProfile, 
  EnhancedKYCSubmission,
  KYCStats,
  KYCSubmissionsResponse 
} from '@/types/database';

export async function GET() {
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

    // Get all KYC submissions
    const { data: submissions, error: submissionsError } = await supabase
      .from('kyc_submissions')
      .select(`
        id,
        user_id,
        full_name,
        email,
        cnic_number,
        phone_number,
        address,
        city,
        state,
        country,
        postal_code,
        date_of_birth,
        occupation,
        working_hours,
        preferred_meeting_locations,
        additional_info,
        status,
        submitted_at,
        reviewed_at,
        reviewed_by,
        review_notes,
        rejection_reason
      `)
      .order('submitted_at', { ascending: false });

    if (submissionsError) {
      console.error('Error fetching KYC submissions:', submissionsError);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch submissions' },
        { status: 500 }
      );
    }

    const typedSubmissions = submissions as KYCSubmission[] | null;

    // Get reviewer names for submissions that have been reviewed
    const reviewerIds = typedSubmissions
      ?.filter(s => s.reviewed_by)
      .map(s => s.reviewed_by!)
      .filter((id, index, arr) => arr.indexOf(id) === index); // unique IDs

    let reviewers: ReviewerProfile[] = [];
    if (reviewerIds && reviewerIds.length > 0) {
      const { data: reviewerProfiles, error: reviewerError } = await supabase
        .from('user_profiles')
        .select('user_id, full_name, email')
        .in('user_id', reviewerIds);
      
      if (reviewerError) {
        console.error('Error fetching reviewer profiles:', reviewerError);
      }
      
      reviewers = (reviewerProfiles as ReviewerProfile[]) || [];
    }

    // Enhance submissions with reviewer information
    const enhancedSubmissions: EnhancedKYCSubmission[] = typedSubmissions?.map(submission => ({
      ...submission,
      reviewer: submission.reviewed_by 
        ? reviewers.find(r => r.user_id === submission.reviewed_by) || null
        : null
    })) || [];

    // Calculate statistics
    const stats: KYCStats = {
      total: typedSubmissions?.length || 0,
      pending: typedSubmissions?.filter(s => s.status === 'pending').length || 0,
      under_review: typedSubmissions?.filter(s => s.status === 'under_review').length || 0,
      approved: typedSubmissions?.filter(s => s.status === 'approved').length || 0,
      rejected: typedSubmissions?.filter(s => s.status === 'rejected').length || 0
    };

    const response: KYCSubmissionsResponse = {
      success: true,
      data: enhancedSubmissions,
      stats,
      message: 'KYC submissions retrieved successfully'
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error in GET /api/admin/kyc/submissions:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
