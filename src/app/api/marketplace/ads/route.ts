import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');
    const search = searchParams.get('search') || '';
    const minPrice = searchParams.get('min_price');
    const maxPrice = searchParams.get('max_price');

    // Use the marketplace_ads view that only shows verified sellers
    let query = supabase
      .from('marketplace_ads')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    // Apply search filter
    if (search) {
      query = query.or(`title.ilike.%${search}%,seller_name.ilike.%${search}%`);
    }

    // Apply price filters
    if (minPrice) {
      query = query.gte('price', parseFloat(minPrice));
    }
    if (maxPrice) {
      query = query.lte('price', parseFloat(maxPrice));
    }

    const { data: ads, error } = await query;

    if (error) {
      console.error('Error fetching marketplace ads:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch ads' },
        { status: 500 }
      );
    }

    // Get total count for pagination
    let countQuery = supabase
      .from('marketplace_ads')
      .select('*', { count: 'exact', head: true });

    if (search) {
      countQuery = countQuery.or(`title.ilike.%${search}%,seller_name.ilike.%${search}%`);
    }
    if (minPrice) {
      countQuery = countQuery.gte('price', parseFloat(minPrice));
    }
    if (maxPrice) {
      countQuery = countQuery.lte('price', parseFloat(maxPrice));
    }

    const { count } = await countQuery;

    return NextResponse.json({
      success: true,
      data: ads || [],
      pagination: {
        total: count || 0,
        limit,
        offset,
        hasMore: (count || 0) > offset + limit
      }
    });

  } catch (error) {
    console.error('Error in GET /api/marketplace/ads:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
