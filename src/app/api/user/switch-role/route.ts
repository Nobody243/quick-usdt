import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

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
    const { role } = body;

    // Validate role
    if (!role || !['buyer', 'seller'].includes(role)) {
      return NextResponse.json(
        { success: false, error: 'Invalid role. Must be "buyer" or "seller"' },
        { status: 400 }
      );
    }

    // Get current profile to check if role switch is allowed
    const { data: currentProfile, error: profileError } = await supabase
      .from('user_profiles')
      .select('role, kyc_status')
      .eq('user_id', user.id)
      .single();

    if (profileError || !currentProfile) {
      return NextResponse.json(
        { success: false, error: 'Profile not found' },
        { status: 404 }
      );
    }

    // Check if user can switch to seller role
    if (role === 'seller' && currentProfile.kyc_status !== 'approved') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'KYC verification required to become a seller',
          requiresKyc: true
        },
        { status: 403 }
      );
    }

    // Update user role
    const { data: updatedProfile, error: updateError } = await supabase
      .from('user_profiles')
      .update({ 
        role,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', user.id)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating user role:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to update role' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedProfile,
      message: `Successfully switched to ${role} mode`
    });

  } catch (error) {
    console.error('Error in POST /api/user/switch-role:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
