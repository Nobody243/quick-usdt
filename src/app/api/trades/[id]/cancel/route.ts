import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function PUT(req: Request, { params }: any) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    const { data: trade } = await supabase.from('trades').select('id,buyer_id,seller_id,status').eq('id', params.id).single()
    if (!trade) return NextResponse.json({ success: false, error: 'Trade not found' }, { status: 404 })

    // Buyer or seller can cancel if not yet released
    if (trade.buyer_id !== user.id && trade.seller_id !== user.id) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    if (trade.status === 'released') return NextResponse.json({ success: false, error: 'Invalid state transition' }, { status: 400 })

    const { data, error } = await supabase.from('trades').update({ status: 'cancelled', updated_at: new Date().toISOString() }).eq('id', params.id).select().single()
    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    return NextResponse.json({ success: true, data })
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 400 })
  }
}
