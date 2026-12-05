import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AlertCircle } from 'lucide-react'

import { getSessionUser } from '@/lib/auth'
import { isDemoMode } from '@/lib/config'
import { safeRedirectPath } from '@/lib/validation'
import { AuthShell } from '@/components/auth/auth-shell'
import { DemoSignIn } from '@/components/auth/demo-sign-in'
import { SignInForm } from '@/components/auth/sign-in-form'
import { Alert, AlertDescription } from '@/components/ui/alert'

export const metadata: Metadata = { title: 'Sign in' }

const linkClass =
  'font-medium text-foreground underline underline-offset-4 hover:text-primary-ink'

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>
}) {
  const params = await searchParams
  const next = safeRedirectPath(
    Array.isArray(params.next) ? params.next[0] : params.next
  )
  if (await getSessionUser()) redirect(next)

  if (isDemoMode) {
    return (
      <AuthShell
        title="Try the demo"
        description="Pick a sample account. No sign-up, no password, nothing to install."
        footer={
          <>
            Signing in sets a cookie that remembers which sample account you
            chose. Signing out clears it along with any demo changes.
          </>
        }
      >
        <DemoSignIn next={next} />
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Sign in"
      description="Welcome back. Enter your email and password."
      footer={
        <>
          New here?{' '}
          <Link href="/auth/sign-up" className={linkClass}>
            Create an account
          </Link>
        </>
      }
    >
      <div className="grid gap-4">
        {params.error ? (
          <Alert variant="destructive" role="alert">
            <AlertCircle aria-hidden />
            <AlertDescription>
              That confirmation link is invalid or has expired. Sign in or
              request a new one by signing up again.
            </AlertDescription>
          </Alert>
        ) : null}
        <SignInForm next={next} />
      </div>
    </AuthShell>
  )
}
