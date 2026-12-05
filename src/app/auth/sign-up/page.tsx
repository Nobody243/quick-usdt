import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { getSessionUser } from '@/lib/auth'
import { isDemoMode } from '@/lib/config'
import { AuthShell } from '@/components/auth/auth-shell'
import { SignUpForm } from '@/components/auth/sign-up-form'

export const metadata: Metadata = { title: 'Create account' }

export default async function SignUpPage() {
  // Accounts do not exist in demo mode; send visitors to the demo sign-in.
  if (isDemoMode) redirect('/auth/sign-in')
  if (await getSessionUser()) redirect('/dashboard')

  return (
    <AuthShell
      title="Create your account"
      description="Buy from any offer straight away. Verify later if you want to post your own."
      footer={
        <>
          Already have an account?{' '}
          <Link
            href="/auth/sign-in"
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary-ink"
          >
            Sign in
          </Link>
        </>
      }
    >
      <SignUpForm />
    </AuthShell>
  )
}
