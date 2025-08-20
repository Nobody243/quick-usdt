import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()
    
    // First, try to get existing ads to see what columns are available
    const { data: adsData, error: adsError } = await supabase
      .from('ads')
      .select('*')
      .limit(1)
    
    let availableColumns: string[] = []
    if (adsData && adsData.length > 0) {
      availableColumns = Object.keys(adsData[0])
    }

    // Check if new columns exist by trying to select them specifically
    const columnsToCheck = ['usdt_amount', 'price_usd', 'min_order', 'max_order', 'payment_methods']
    const columnStatus: Record<string, boolean> = {}
    
    for (const col of columnsToCheck) {
      try {
        const { error } = await supabase
          .from('ads')
          .select(col)
          .limit(1)
        columnStatus[col] = error === null
      } catch {
        columnStatus[col] = false
      }
    }

    return NextResponse.json({ 
      success: true,
      availableColumns,
      columnStatus,
      sampleData: adsData?.[0] || null,
      hasAnyAds: adsData && adsData.length > 0
    })
  } catch (err) {
    console.error('Error checking schema:', err)
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 })
  }
}
