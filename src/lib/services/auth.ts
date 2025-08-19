import { supabase } from '../supabase/client'
import { AuthForm, User } from '@/types'

export class AuthService {
  // Sign up with email and password
  static async signUp(data: AuthForm) {
    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          username: data.username,
        },
      },
    })

    if (error) {
      throw new Error(`Failed to sign up: ${error.message}`)
    }

    return authData
  }

  // Sign in with email and password
  static async signIn(data: Pick<AuthForm, 'email' | 'password'>) {
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })

    if (error) {
      throw new Error(`Failed to sign in: ${error.message}`)
    }

    return authData
  }

  // Sign out
  static async signOut() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      throw new Error(`Failed to sign out: ${error.message}`)
    }

    return true
  }

  // Get current user
  static async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error) {
      throw new Error(`Failed to get current user: ${error.message}`)
    }

    return user
  }

  // Get user row by ID from the `users` table
  static async getUser(userId: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) throw new Error(`Failed to get user: ${error.message}`)
    return data as User
  }

  // Get current user's profile
  static async getCurrentProfile() {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return null
    }

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error) {
      throw new Error(`Failed to get profile: ${error.message}`)
    }

    return data
  }

  // Update user profile (users table)
  static async updateProfile(profileData: Partial<User>) {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      throw new Error('User must be authenticated to update profile')
    }

    const { data, error } = await supabase
      .from('users')
      .update({
        username: profileData.username,
        avatar_url: profileData.avatar_url,
        location: profileData.location,
      })
      .eq('id', user.id)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to update profile: ${error.message}`)
    }

    return data
  }

  // Reset password
  static async resetPassword(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    })

    if (error) {
      throw new Error(`Failed to send reset email: ${error.message}`)
    }

    return true
  }

  // Update password
  static async updatePassword(newPassword: string) {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    })

    if (error) {
      throw new Error(`Failed to update password: ${error.message}`)
    }

    return true
  }
}
