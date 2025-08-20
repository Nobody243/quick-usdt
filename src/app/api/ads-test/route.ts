import { NextResponse } from 'next/server';
import { z } from 'zod';

const CreateAdSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100),
  description: z.string().optional(),
  type: z.enum(['buy', 'sell']),
  usdt_amount: z.number().positive('USDT amount must be positive'),
  price_usd: z.number().positive('Price must be positive'),
  min_order: z.number().positive('Minimum order must be positive'),
  max_order: z.number().positive('Maximum order must be positive'),
  payment_methods: z.array(z.string()).min(1, 'At least one payment method required'),
});

export async function GET() {
  return NextResponse.json({
    success: true,
    data: [],
    message: 'Test ads endpoint - no database connection yet'
  });
}

export async function POST(req: Request) {
  try {
    console.log('=== Ad Creation API Called ===');
    
    const body = await req.json();
    console.log('Received body:', JSON.stringify(body, null, 2));
    
    // Validate the data
    const parsed = CreateAdSchema.parse(body);
    console.log('Validation passed:', parsed);
    
    // Validate min_order <= max_order
    if (parsed.min_order > parsed.max_order) {
      console.log('Validation error: min_order > max_order');
      return NextResponse.json({ 
        success: false, 
        error: 'Minimum order cannot be greater than maximum order' 
      }, { status: 400 });
    }
    
    // For now, just return success without database
    const mockAd = {
      id: 'test-' + Date.now(),
      ...parsed,
      status: 'active',
      created_at: new Date().toISOString(),
      seller: {
        id: 'test-user',
        full_name: 'Test User',
        rating: 5.0,
        total_trades: 0,
        verified: true
      }
    };
    
    console.log('Mock ad created:', mockAd);
    
    return NextResponse.json({ 
      success: true, 
      data: mockAd,
      message: 'Ad created successfully (test mode)'
    }, { status: 201 });
    
  } catch (err) {
    console.error('Error in POST /api/ads-test:', err);
    if (err instanceof z.ZodError) {
      console.log('Validation errors:', err.issues);
      return NextResponse.json({ 
        success: false, 
        error: 'Validation error', 
        details: err.issues 
      }, { status: 400 });
    }
    return NextResponse.json({ 
      success: false, 
      error: (err as Error).message 
    }, { status: 400 });
  }
}
