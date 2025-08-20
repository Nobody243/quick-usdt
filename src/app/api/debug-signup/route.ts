import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  console.log('\n=== DEBUG SIGN-UP START ===')
  
  try {
    const body = await request.json()
    console.log('1. Request body received:', {
      email: body.email,
      firstName: body.firstName,
      lastName: body.lastName,
      hasPassword: !!body.password,
      passwordLength: body.password?.length
    })

    // Validate required fields
    if (!body.email || !body.password || !body.firstName || !body.lastName) {
      const missing = []
      if (!body.email) missing.push('email')
      if (!body.password) missing.push('password')
      if (!body.firstName) missing.push('firstName')
      if (!body.lastName) missing.push('lastName')
      
      console.log('2. VALIDATION ERROR - Missing fields:', missing)
      return NextResponse.json({
        error: `Missing required fields: ${missing.join(', ')}`
      }, { status: 400 })
    }

    console.log('3. Creating Supabase client...')
    const supabase = await createClient()
    console.log('4. Supabase client created successfully')

    console.log('5. Attempting sign-up with Supabase...')
    const signUpData = {
      email: body.email,
      password: body.password,
      options: {
        data: {
          first_name: body.firstName,
          last_name: body.lastName,
          full_name: `${body.firstName} ${body.lastName}`.trim(),
        },
      },
    }
    console.log('6. Sign-up data prepared:', {
      email: signUpData.email,
      passwordLength: signUpData.password.length,
      metadata: signUpData.options.data
    })

    const { data, error } = await supabase.auth.signUp(signUpData)
    
    console.log('7. Supabase response received:', {
      hasUser: !!data?.user,
      userEmail: data?.user?.email,
      userId: data?.user?.id,
      emailConfirmed: data?.user?.email_confirmed_at,
      hasSession: !!data?.session,
      errorMessage: error?.message,
      errorStatus: error?.status
    })

    if (error) {
      console.log('8. ERROR from Supabase:', error)
      return NextResponse.json({
        error: error.message,
        details: {
          status: error.status,
          name: error.name
        }
      }, { status: 400 })
    }

    if (!data.user) {
      console.log('9. ERROR: No user returned from Supabase')
      return NextResponse.json({
        error: 'No user created - unknown error'
      }, { status: 500 })
    }

    console.log('10. SUCCESS: User created successfully')
    console.log('=== DEBUG SIGN-UP END ===\n')

    return NextResponse.json({
      success: true,
      user: data.user,
      session: data.session,
      message: data.user.email_confirmed_at 
        ? 'Account created and confirmed!' 
        : 'Account created! Please check your email for confirmation.'
    })

  } catch (error) {
    console.log('=== CRITICAL ERROR ===')
    console.error('Exception caught:', error)
    console.log('=== DEBUG SIGN-UP END ===\n')
    
    return NextResponse.json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
