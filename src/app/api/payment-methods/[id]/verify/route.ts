import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// This endpoint should be protected as admin-only. For now we check a simple env var ADMIN_USER_ID for demo purposes.
export async function PUT(req: Request, { params }: any) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    // Simple admin check - in real app check user's role
    const adminId = process.env.ADMIN_USER_ID
    if (!adminId || user.id !== adminId) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })

    const { data, error } = await supabase.from('payment_methods').update({ verified: true }).eq('id', params.id).select().single()
    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    return NextResponse.json({ success: true, data })
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 400 })
  }
}
