import type { Metadata } from 'next'
import Link from 'next/link'
import { BadgeCheck, Clock, ShieldOff, XCircle } from 'lucide-react'

import { requireUser } from '@/lib/auth'
import { getStore } from '@/lib/data'
import { formatDateTime } from '@/lib/format'
import { KycForm } from '@/components/account/kyc-form'
import { PageHeader } from '@/components/shared/page-header'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export const metadata: Metadata = { title: 'Seller verification' }

const STEPS = [
  'Submit your identity details.',
  'An admin reviews the submission.',
  'Once approved, your account becomes a seller account and you can post offers.',
]

export default async function KycPage() {
  const user = await requireUser('/kyc')
  const store = getStore()
  const isDemo = store.mode === 'demo'
  const submission = isDemo ? null : await store.getMyKyc()

  const approved = user.kyc_status === 'approved'
  const pending = user.kyc_status === 'pending'
  const showForm = !approved && !pending

  return (
    <div className="container grid gap-6 py-10">
      <PageHeader
        eyebrow="Account"
        title="Seller verification"
        description="Posting offers requires a one-time identity check. Buying does not."
      />

      {isDemo ? (
        <Alert variant="warn">
          <ShieldOff aria-hidden />
          <AlertTitle>Verification is disabled in the demo</AlertTitle>
          <AlertDescription>
            This public demo never collects identity details or documents. The
            form below is a read-only preview of the real flow.
            {approved
              ? ' The sample seller account is already marked as verified.'
              : ' To explore seller features, sign out and continue as the sample seller.'}
          </AlertDescription>
        </Alert>
      ) : null}

      {approved ? (
        <Alert variant="info">
          <BadgeCheck aria-hidden />
          <AlertTitle>You are verified</AlertTitle>
          <AlertDescription>
            Your account can post offers.{' '}
            <Link
              href="/seller/ads"
              className="font-medium text-foreground underline underline-offset-4"
            >
              Manage your offers
            </Link>
          </AlertDescription>
        </Alert>
      ) : null}

      {pending ? (
        <Alert variant="warn">
          <Clock aria-hidden />
          <AlertTitle>Submission under review</AlertTitle>
          <AlertDescription>
            {submission
              ? `Submitted ${formatDateTime(submission.created_at)}. You will be able to post offers once it is approved.`
              : 'You will be able to post offers once it is approved.'}
          </AlertDescription>
        </Alert>
      ) : null}

      {user.kyc_status === 'rejected' ? (
        <Alert variant="destructive">
          <XCircle aria-hidden />
          <AlertTitle>Your last submission was rejected</AlertTitle>
          <AlertDescription>
            {submission?.rejection_reason ?? 'No reason was recorded.'} You can
            correct the details and submit again.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        {showForm || isDemo ? (
          <Card>
            <CardHeader>
              <CardTitle>Identity details</CardTitle>
              <CardDescription>
                {isDemo
                  ? 'Preview only. Fields are disabled and nothing can be submitted.'
                  : 'Stored privately. Only you and the reviewing admin can read them.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <KycForm preview={isDemo} />
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Nothing to do right now</CardTitle>
              <CardDescription>
                {approved
                  ? 'Your identity is verified.'
                  : 'We will update this page when a decision is made.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="secondary">
                <Link href="/dashboard">Back to dashboard</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>How it works</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="grid gap-3 text-sm text-muted-foreground">
              {STEPS.map((step, index) => (
                <li key={step} className="grid grid-cols-[auto_1fr] gap-3">
                  <span className="font-mono text-xs leading-5 text-primary-ink">
                    0{index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
