import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    console.log('Test API endpoint called')
    const body = await request.json()
    console.log('Request body:', body)
    
    return NextResponse.json({
      success: true,
      message: 'Test endpoint working',
      receivedData: body
    })
  } catch (error) {
    console.error('Test API error:', error)
    return NextResponse.json(
      { error: 'Test API error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
