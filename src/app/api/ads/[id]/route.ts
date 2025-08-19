import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const UpdateAdSchema = z.object({
  title: z.string().min(3).optional(),
  description: z.string().min(10).optional(),
  price: z.number().positive().optional(),
  amount: z.number().positive().optional(),
  status: z.enum(['active', 'inactive']).optional(),
})

export async function GET(req: Request, { params }: any) {
  try {
    const supabase = await createClient()
    const { id } = params
    const { data, error } = await supabase.from('ads').select('*, seller:users!inner(id,email,full_name)').eq('id', id).single()
    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 404 })
    return NextResponse.json({ success: true, data })
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 400 })
  }
}

export async function PUT(req: Request, { params }: any) {
  try {
    const body = await req.json()
    const parsed = UpdateAdSchema.parse(body)
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    const { data: existing } = await supabase.from('ads').select('seller_id').eq('id', params.id).single()
    if (!existing || existing.seller_id !== user.id) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })

    const { data, error } = await supabase.from('ads').update(parsed).eq('id', params.id).select().single()
    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    return NextResponse.json({ success: true, data })
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 400 })
  }
}

export async function DELETE(req: Request, { params }: any) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    const { data: existing } = await supabase.from('ads').select('seller_id').eq('id', params.id).single()
    if (!existing || existing.seller_id !== user.id) return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })

    const { error } = await supabase.from('ads').delete().eq('id', params.id)
    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 400 })
  }
}
