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
  title: z.string().min(1, 'Title is required').max(100),
  description: z.string().optional(),
  type: z.enum(['buy', 'sell']),
  usdt_amount: z.number().positive('USDT amount must be positive'),
  price_usd: z.number().positive('Price must be positive'),
  min_order: z.number().positive('Minimum order must be positive'),
  max_order: z.number().positive('Maximum order must be positive'),
  payment_methods: z.array(z.string()).min(1, 'At least one payment method required'),
  is_premium: z.boolean().optional().default(false),
})

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const parsed = AdsQuerySchema.parse(Object.fromEntries(url.searchParams))
    const supabase = await createClient()

    // Get ads with seller profile information
    // Use comprehensive column selection to handle both old and new schema
    let query = supabase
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
        is_premium,
        created_at,
        seller_id,
        user_profiles!seller_id(
          id,
          full_name,
          avatar_url,
          rating,
          total_trades,
          successful_trades,
          verified,
          trading_since
        )
      `)
      .eq('status', 'active')

    if (parsed.type) query = query.eq('type', parsed.type)
    
    // Filter by price - try new column first, fallback to old
    if (parsed.min_price) {
      query = query.or(`price_usd.gte.${parsed.min_price},price.gte.${parsed.min_price}`)
    }
    if (parsed.max_price) {
      query = query.or(`price_usd.lte.${parsed.max_price},price.lte.${parsed.max_price}`)
    }

    const limit = parsed.limit ?? 50
    const { data, error } = await query
      .order('is_premium', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('Error fetching ads:', error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }
    
    // Normalize the data to ensure consistency
    const normalizedData = data?.map(ad => ({
      ...ad,
      // Ensure both old and new fields are populated
      amount: ad.usdt_amount || ad.amount,
      price: ad.price_usd || ad.price,
      usdt_amount: ad.usdt_amount || ad.amount,
      price_usd: ad.price_usd || ad.price,
      min_order: ad.min_order || 50, // Default minimum
      max_order: ad.max_order || (ad.usdt_amount || ad.amount) * (ad.price_usd || ad.price),
      payment_methods: ad.payment_methods || ['Bank Transfer'],
      seller: ad.user_profiles || {
        id: ad.seller_id,
        full_name: 'Unknown User',
        rating: 0,
        total_trades: 0,
        successful_trades: 0,
        verified: false,
        trading_since: ad.created_at
      }
    }))
    
    return NextResponse.json({ success: true, data: normalizedData })
  } catch (err) {
    console.error('Error in GET /api/ads:', err)
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 400 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    console.log('Creating ad with data:', body)
    
    const parsed = CreateAdSchema.parse(body)
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    // Validate min_order <= max_order
    if (parsed.min_order > parsed.max_order) {
      return NextResponse.json({ 
        success: false, 
        error: 'Minimum order cannot be greater than maximum order' 
      }, { status: 400 })
    }

    // Create comprehensive insert object that works with both old and new schema
    const insert = {
      seller_id: user.id,
      title: parsed.title,
      description: parsed.description || null,
      type: parsed.type,
      // Include both old and new column formats
      amount: parsed.usdt_amount,          // Old schema
      price: parsed.price_usd,             // Old schema  
      usdt_amount: parsed.usdt_amount,     // New schema
      price_usd: parsed.price_usd,         // New schema
      min_order: parsed.min_order,         // New schema
      max_order: parsed.max_order,         // New schema
      payment_methods: parsed.payment_methods, // New schema
      is_premium: parsed.is_premium || false,  // Premium feature
      payment_method_id: null,             // Legacy field, set to null
      status: 'active',
    }

    console.log('Inserting ad with comprehensive schema:', insert)

    const { data, error } = await supabase
      .from('ads')
      .insert(insert)
      .select(`
        *,
        user_profiles!seller_id(
          id,
          full_name,
          avatar_url,
          rating,
          total_trades,
          verified
        )
      `)
      .single()

    if (error) {
      console.error('Database error creating ad:', error)
      
      // If error is about missing columns, try with basic schema only
      if (error.message.includes('column') && error.message.includes('does not exist')) {
        console.log('Trying with basic schema only...')
        const basicInsert = {
          seller_id: user.id,
          title: parsed.title,
          description: parsed.description || null,
          type: parsed.type,
          amount: parsed.usdt_amount,
          price: parsed.price_usd,
          payment_method_id: null,
          status: 'active',
        }
        
        const { data: basicData, error: basicError } = await supabase
          .from('ads')
          .insert(basicInsert)
          .select(`
            *,
            user_profiles!seller_id(
              id,
              full_name,
              avatar_url,
              rating,
              total_trades,
              verified
            )
          `)
          .single()
          
        if (basicError) {
          return NextResponse.json({ success: false, error: basicError.message }, { status: 500 })
        }
        
        console.log('Ad created with basic schema:', basicData)
        return NextResponse.json({ success: true, data: basicData }, { status: 201 })
      }
      
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    console.log('Ad created successfully:', data)
    return NextResponse.json({ success: true, data }, { status: 201 })
  } catch (err) {
    console.error('Error in POST /api/ads:', err)
    if (err instanceof z.ZodError) {
      return NextResponse.json({ 
        success: false, 
        error: 'Validation error', 
        details: err.issues 
      }, { status: 400 })
    }
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 400 })
  }
}
