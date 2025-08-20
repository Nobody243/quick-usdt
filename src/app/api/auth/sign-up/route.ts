import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    console.log('Sign-up API called')
    const { email, password, firstName, lastName } = await request.json()
    console.log('Received data:', { email, firstName, lastName, passwordLength: password?.length })

    if (!email || !password) {
      console.log('Missing email or password')
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    if (!firstName || !lastName) {
      console.log('Missing first name or last name')
      return NextResponse.json(
        { error: 'First name and last name are required' },
        { status: 400 }
      )
    }

    console.log('Creating Supabase client...')
    const supabase = await createClient()
    console.log('Supabase client created successfully')

    // Sign up the user
    console.log('Attempting to sign up user with Supabase...')
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
          full_name: `${firstName} ${lastName}`.trim(),
        },
      },
    })

    console.log('Supabase signUp result:', { 
      success: !!data.user, 
      error: error?.message,
      userEmail: data.user?.email,
      emailConfirmed: data.user?.email_confirmed_at 
    })

    if (error) {
      console.error('Supabase auth error:', error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    // Create user profile if user was created successfully
    if (data.user && !error) {
      console.log('Creating user profile...')
      const { error: profileError } = await supabase
        .from('user_profiles')
        .insert({
          id: data.user.id,
          email: data.user.email,
          first_name: firstName,
          last_name: lastName,
          full_name: `${firstName} ${lastName}`.trim(),
        })

      if (profileError) {
        console.error('Error creating user profile:', profileError)
        // Don't fail the signup if profile creation fails, but log it
      } else {
        console.log('User profile created successfully')
      }
    }

    console.log('Sign-up successful, returning response...')
    return NextResponse.json({
      success: true,
      user: data.user,
      session: data.session,
      message: data.user?.email_confirmed_at 
        ? 'Account created successfully!' 
        : 'Please check your email to confirm your account.'
    })

  } catch (error) {
    console.error('Sign-up error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
