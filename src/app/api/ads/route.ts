import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const AdsQuerySchema = z.object({
  type: z.enum(['buy', 'sell']).optional(),
  payment_method: z.string().optional(),
  min_price: z.preprocess((v) => (v ? Number(v) : undefined), z.number().optional()),
  max_price: z.preprocess((v) => (v ? Number(v) : undefined), z.number().optional()),
  limit: z.preprocess((v) => (v ? Number(v) : 50), z.number().optional()),
})

const CreateAdSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  type: z.enum(['buy', 'sell']),
  price: z.number().positive(),
  amount: z.number().positive(),
  payment_method_id: z.string().uuid().optional(),
  is_sponsored: z.boolean().optional(),
})

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const parsed = AdsQuerySchema.parse(Object.fromEntries(url.searchParams))
    const supabase = await createClient()

    let query = supabase.from('ads').select('*, seller:users!inner(id,email,full_name)').eq('status', 'active')

    if (parsed.type) query = query.eq('type', parsed.type)
    if (parsed.payment_method) query = query.eq('payment_method_id', parsed.payment_method)
    if (parsed.min_price) query = query.gte('price', parsed.min_price)
    if (parsed.max_price) query = query.lte('price', parsed.max_price)

  const limit = parsed.limit ?? 50
  const { data, error } = await query.order('created_at', { ascending: false }).limit(limit)

    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    return NextResponse.json({ success: true, data })
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 400 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = CreateAdSchema.parse(body)
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    const insert = {
      seller_id: user.id,
      title: parsed.title,
      description: parsed.description,
      type: parsed.type,
      price: parsed.price,
      amount: parsed.amount,
      payment_method_id: parsed.payment_method_id || null,
      status: 'active',
      is_sponsored: parsed.is_sponsored || false,
    }

    const { data, error } = await supabase.from('ads').insert(insert).select().single()
    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    return NextResponse.json({ success: true, data }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 400 })
  }
}
