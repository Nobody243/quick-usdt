import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value;
          },
        },
      }
    );

    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Check if user is a verified seller
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('role, kyc_verified')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json(
        { success: false, error: 'User profile not found' },
        { status: 404 }
      );
    }

    if (profile.role !== 'seller' || !profile.kyc_verified) {
      return NextResponse.json(
        { success: false, error: 'Only verified sellers can access this endpoint' },
        { status: 403 }
      );
    }

    // Get user's ads with comprehensive column selection
    const { data: ads, error } = await supabase
      .from('ads')
      .select(`
        id,
        title,
        description,
        type,
        amount,
        price,
        usdt_amount,
        price_usd,
        min_order,
        max_order,
        payment_methods,
        status,
        is_premium,
        created_at,
        updated_at
      `)
      .eq('seller_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching seller ads:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch ads' },
        { status: 500 }
      );
    }

    // Normalize the data to ensure consistency between old and new schema
    const normalizedData = ads?.map(ad => ({
      ...ad,
      // Ensure both old and new fields are populated
      usdt_amount: ad.usdt_amount || ad.amount || 0,
      price_usd: ad.price_usd || ad.price || 0,
      min_order: ad.min_order || 50,
      max_order: ad.max_order || (ad.usdt_amount || ad.amount || 0),
      payment_methods: ad.payment_methods || ['Cash'],
      is_premium: ad.is_premium || false,
    }));

    return NextResponse.json({
      success: true,
      data: normalizedData || []
    });

  } catch (error) {
    console.error('Error in seller ads API:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
