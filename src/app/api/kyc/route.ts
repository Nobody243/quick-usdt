import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const KycSchema = z.object({
  document_url: z.string().url(),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = KycSchema.parse(body)
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

    // insert kyc submission record (document already uploaded to private bucket by client)
    const { data, error } = await supabase.from('kyc_submissions').insert({ user_id: user.id, document_url: parsed.document_url, status: 'pending' }).select().single()
    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    return NextResponse.json({ success: true, data }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 400 })
  }
}
