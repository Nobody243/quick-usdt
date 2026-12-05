import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Inbox } from 'lucide-react'

import { requireUser } from '@/lib/auth'
import { getStore } from '@/lib/data'
import { KycReviewList } from '@/components/account/kyc-review-list'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'

export const metadata: Metadata = { title: 'KYC review' }

export default async function AdminKycPage() {
  const user = await requireUser('/admin/kyc')
  // Non-admins get a 404. The database enforces the same rule through RLS and
  // the review_kyc function, so this check is not the only line of defence.
  if (user.role !== 'admin') notFound()

  const submissions = await getStore().listKycSubmissions()
  const pending = submissions.filter((s) => s.status === 'pending')
  const reviewed = submissions.filter((s) => s.status !== 'pending')

  return (
    <div className="container grid gap-8 py-10">
      <PageHeader
        eyebrow="Admin"
        title="Seller verification requests"
        description="Approving a request turns the account into a seller account."
      />
      <section className="grid gap-3" aria-labelledby="pending-heading">
        <h2 id="pending-heading" className="text-lg font-semibold">
          Pending ({pending.length})
        </h2>
        {pending.length > 0 ? (
          <KycReviewList submissions={pending} />
        ) : (
          <EmptyState icon={Inbox} title="No pending requests" />
        )}
      </section>
      {reviewed.length > 0 ? (
        <section className="grid gap-3" aria-labelledby="reviewed-heading">
          <h2 id="reviewed-heading" className="text-lg font-semibold">
            Reviewed
          </h2>
          <KycReviewList submissions={reviewed} />
        </section>
      ) : null}
    </div>
  )
}
