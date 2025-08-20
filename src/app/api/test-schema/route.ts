import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()
    
    // Test data to verify schema compatibility
    const testData = {
      seller_id: '00000000-0000-0000-0000-000000000000', // Dummy ID for testing
      title: 'Test Ad - Schema Validation',
      description: 'Testing schema compatibility',
      type: 'sell' as const,
      amount: 1000,           // Old schema
      price: 0.9950,          // Old schema
      usdt_amount: 1000,      // New schema
      price_usd: 0.9950,      // New schema
      min_order: 50,          // New schema
      max_order: 5000,        // New schema
      payment_methods: ['Bank Transfer', 'PayPal'], // New schema
      status: 'active'
    }
    
    console.log('Testing schema compatibility with data:', testData)
    
    // Try to insert (this will fail due to foreign key, but we can see column errors)
    const { data, error } = await supabase
      .from('ads')
      .insert(testData)
      .select()
    
    if (error) {
      // Check if error is about columns vs foreign key constraint
      if (error.message.includes('column') && error.message.includes('does not exist')) {
        return NextResponse.json({ 
          success: false, 
          error: 'Schema compatibility issue',
          details: error.message,
          missingColumns: true
        })
      } else if (error.message.includes('violates foreign key constraint')) {
        return NextResponse.json({ 
          success: true, 
          message: 'Schema is compatible (foreign key error expected)',
          error: error.message,
          schemaCompatible: true
        })
      } else {
        return NextResponse.json({ 
          success: false, 
          error: error.message,
          details: error
        })
      }
    }
    
    // If we get here, the insert worked (shouldn't happen with dummy seller_id)
    return NextResponse.json({ 
      success: true, 
      data,
      message: 'Unexpected success - delete this test record'
    })
    
  } catch (err) {
    console.error('Error testing schema:', err)
    return NextResponse.json({ 
      success: false, 
      error: (err as Error).message 
    })
  }
}
