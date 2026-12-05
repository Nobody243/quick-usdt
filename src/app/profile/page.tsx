import type { Metadata } from 'next'
import Link from 'next/link'

import { requireUser } from '@/lib/auth'
import { isDemoMode } from '@/lib/config'
import { formatDate } from '@/lib/format'
import { ProfileForm } from '@/components/account/profile-form'
import { PageHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export const metadata: Metadata = { title: 'Profile' }

const KYC_COPY = {
  none: 'Not verified. Verification is required to post offers.',
  pending: 'Your verification is being reviewed.',
  approved: 'Verified. You can post offers.',
  rejected: 'Your last submission was rejected. You can submit again.',
} as const

export default async function ProfilePage() {
  const user = await requireUser('/profile')

  return (
    <div className="container grid gap-6 py-10">
      <PageHeader
        eyebrow="Account"
        title="Profile"
        description="Your public details and account status."
        actions={
          <Button asChild variant="outline">
            <Link href={`/traders/${user.id}`}>View public profile</Link>
          </Button>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <Card>
          <CardHeader>
            <CardTitle>Public details</CardTitle>
            <CardDescription>
              {isDemoMode
                ? 'Demo: changes are stored in a cookie in your browser only.'
                : 'Shown to other traders alongside your offers and reviews.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileForm profile={user} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <dl className="grid gap-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Username</dt>
                <dd className="font-mono">{user.username}</dd>
              </div>
              {user.email ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Email</dt>
                  <dd className="truncate">{user.email}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Role</dt>
                <dd>
                  <Badge variant="secondary" className="capitalize">
                    {user.role}
                  </Badge>
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Member since</dt>
                <dd>{formatDate(user.created_at)}</dd>
              </div>
            </dl>
            <div className="grid gap-3 border-t pt-4">
              <p className="text-sm text-muted-foreground">
                {KYC_COPY[user.kyc_status]}
              </p>
              {user.role === 'buyer' ? (
                <Button asChild variant="secondary">
                  <Link href="/kyc">Seller verification</Link>
                </Button>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
