import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const KYCSubmissionSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  cnicNumber: z.string().min(1, 'CNIC/ID number is required'),
  phoneNumber: z.string().min(1, 'Phone number is required'),
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().optional(),
  country: z.string().min(1, 'Country is required'),
  postalCode: z.string().optional(),
  dateOfBirth: z.string().optional(),
  occupation: z.string().optional(),
  workingHours: z.string().optional(),
  preferredMeetingLocations: z.string().optional(),
  additionalInfo: z.string().optional(),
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
    const kycData = KYCSubmissionSchema.parse(body);

    // Check if user profile exists
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('role, kyc_status')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json(
        { success: false, error: 'User profile not found' },
        { status: 404 }
      );
    }

    if (profile.kyc_status === 'verified') {
      return NextResponse.json(
        { success: false, error: 'KYC already verified' },
        { status: 400 }
      );
    }

    // Create comprehensive KYC document object
    const kycDocuments = {
      ...kycData,
      submittedAt: new Date().toISOString(),
      documentType: 'comprehensive_kyc',
      version: '2.0'
    };

    // Update user profile with KYC information
    const { error: updateError } = await supabase
      .from('user_profiles')
      .update({
        full_name: kycData.fullName,
        email: kycData.email,
        phone: kycData.phoneNumber,
        kyc_status: 'pending',
        kyc_documents: kycDocuments,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', user.id);

    if (updateError) {
      console.error('Error updating profile with KYC:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to submit KYC information' },
        { status: 500 }
      );
    }

    // Create a separate KYC submission record for admin review
    const { error: submissionError } = await supabase
      .from('kyc_submissions')
      .insert({
        user_id: user.id,
        full_name: kycData.fullName,
        email: kycData.email,
        cnic_number: kycData.cnicNumber,
        phone_number: kycData.phoneNumber,
        address: kycData.address,
        city: kycData.city,
        state: kycData.state || '',
        country: kycData.country,
        postal_code: kycData.postalCode || '',
        date_of_birth: kycData.dateOfBirth || '',
        occupation: kycData.occupation || '',
        working_hours: kycData.workingHours || '',
        preferred_meeting_locations: kycData.preferredMeetingLocations || '',
        additional_info: kycData.additionalInfo || '',
        status: 'pending',
        submitted_at: new Date().toISOString()
      });

    if (submissionError) {
      console.error('Error creating KYC submission record:', submissionError);
      // Don't fail the request since profile is already updated
    }

    // Create admin notification
    const { error: notificationError } = await supabase
      .from('admin_notifications')
      .insert({
        type: 'kyc_submission',
        title: 'New KYC Submission',
        message: `${kycData.fullName} has submitted KYC information for review`,
        data: {
          user_id: user.id,
          user_email: kycData.email,
          user_phone: kycData.phoneNumber,
          city: kycData.city,
          country: kycData.country
        },
        created_at: new Date().toISOString(),
        read: false
      });

    if (notificationError) {
      console.error('Error creating admin notification:', notificationError);
      // Continue - this is not critical
    }

    return NextResponse.json({
      success: true,
      message: 'KYC information submitted successfully. You will be notified once verified.',
      data: {
        status: 'pending',
        estimatedReviewTime: '1-3 business days'
      }
    });

  } catch (error) {
    console.error('Error in POST /api/kyc/submit:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid KYC data', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
