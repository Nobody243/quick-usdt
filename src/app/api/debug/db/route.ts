import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();
    
    // Test database connection by checking tables
    const { data: tablesData, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .order('table_name');

    if (tablesError) {
      return NextResponse.json({
        success: false,
        error: 'Failed to check tables',
        details: tablesError
      }, { status: 500 });
    }

    // Check user_profiles table structure
    const { data: userProfilesData, error: userProfilesError } = await supabase
      .from('user_profiles')
      .select('*')
      .limit(1);

    // Check ads table structure  
    const { data: adsData, error: adsError } = await supabase
      .from('ads')
      .select('*')
      .limit(1);

    return NextResponse.json({
      success: true,
      tables: tablesData?.map((t: any) => t.table_name) || [],
      userProfilesTest: {
        success: !userProfilesError,
        error: userProfilesError?.message,
        sampleData: userProfilesData
      },
      adsTest: {
        success: !adsError,
        error: adsError?.message,
        sampleData: adsData
      }
    });

  } catch (error) {
    console.error('Debug API error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
