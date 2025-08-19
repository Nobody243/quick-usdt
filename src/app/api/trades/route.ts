import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const CreateTradeSchema = z.object({
  ad_id: z.string().uuid(),
  amount: z.number().positive(),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = CreateTradeSchema.parse(body)
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    // Load ad to ensure it exists and get seller
    const { data: ad, error: adErr } = await supabase.from('ads').select('id,seller_id,price,amount,status').eq('id', parsed.ad_id).single()
    if (adErr || !ad) return NextResponse.json({ success: false, error: 'Ad not found' }, { status: 404 })
    if (ad.status !== 'active') return NextResponse.json({ success: false, error: 'Ad not active' }, { status: 400 })

    // Create trade with buyer=user.id and seller from ad
    const insert = {
      buyer_id: user.id,
      seller_id: ad.seller_id,
      ad_id: parsed.ad_id,
      amount: parsed.amount,
      status: 'pending',
    }
    const { data, error } = await supabase.from('trades').insert(insert).select().single()
    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    return NextResponse.json({ success: true, data }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 400 })
  }
}
