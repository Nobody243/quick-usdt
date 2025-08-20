import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    // Get user's own ads
    const { data, error } = await supabase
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
        created_at,
        seller_id
      `)
      .eq('seller_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching user ads:', error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    // Normalize the data
    const normalizedData = data?.map(ad => ({
      ...ad,
      amount: ad.usdt_amount || ad.amount,
      price: ad.price_usd || ad.price,
      usdt_amount: ad.usdt_amount || ad.amount,
      price_usd: ad.price_usd || ad.price,
      min_order: ad.min_order || 50,
      max_order: ad.max_order || (ad.usdt_amount || ad.amount) * (ad.price_usd || ad.price),
      payment_methods: ad.payment_methods || ['Bank Transfer']
    }))

    return NextResponse.json({ success: true, data: normalizedData })
  } catch (err) {
    console.error('Error in GET /api/my-ads:', err)
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const adId = searchParams.get('id')

    if (!adId) {
      return NextResponse.json({ success: false, error: 'Ad ID is required' }, { status: 400 })
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    // Delete the ad (only if it belongs to the user)
    const { error } = await supabase
      .from('ads')
      .delete()
      .eq('id', adId)
      .eq('seller_id', user.id)

    if (error) {
      console.error('Error deleting ad:', error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Ad deleted successfully' })
  } catch (err) {
    console.error('Error in DELETE /api/my-ads:', err)
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 })
  }
}
