'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'

import { reviewKyc } from '@/lib/actions/account'
import type { KycSubmissionWithUser } from '@/lib/data/types'
import { formatDateTime } from '@/lib/format'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

function Decision({ submission }: { submission: KycSubmissionWithUser }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')

  function decide(approve: boolean) {
    startTransition(async () => {
      const result = await reviewKyc({
        id: submission.id,
        approve,
        reason: approve ? null : reason,
      })
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success(approve ? 'Submission approved' : 'Submission rejected')
      setOpen(false)
      router.refresh()
    })
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="buy"
        size="sm"
        disabled={pending}
        onClick={() => decide(true)}
      >
        {pending ? <Loader2 className="animate-spin" /> : null}
        Approve
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" disabled={pending}>
            Reject
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject submission</DialogTitle>
            <DialogDescription>
              The reason is shown to {submission.user.username} so they can fix
              the problem and resubmit.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor={`reason-${submission.id}`}>Reason</Label>
            <Textarea
              id={`reason-${submission.id}`}
              maxLength={300}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              variant="destructive"
              disabled={pending || reason.trim() === ''}
              onClick={() => decide(false)}
            >
              Reject submission
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export function KycReviewList({
  submissions,
}: {
  submissions: KycSubmissionWithUser[]
}) {
  return (
    <ul className="grid gap-4">
      {submissions.map((submission) => (
        <li key={submission.id}>
          <Card>
            <CardHeader className="flex-row items-center justify-between gap-4">
              <CardTitle>{submission.user.username}</CardTitle>
              <Badge
                variant={
                  submission.status === 'approved'
                    ? 'buy'
                    : submission.status === 'rejected'
                      ? 'sell'
                      : 'warn'
                }
                className="capitalize"
              >
                {submission.status}
              </Badge>
            </CardHeader>
            <CardContent className="grid gap-4">
              <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                {(
                  [
                    ['Full name', submission.full_name],
                    ['ID number', submission.id_number],
                    ['Phone', submission.phone],
                    ['Address', submission.address],
                    ['City', submission.city],
                    ['Country', submission.country],
                    ['Submitted', formatDateTime(submission.created_at)],
                  ] as const
                ).map(([label, value]) => (
                  <div key={label} className="grid gap-0.5">
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="break-words">{value}</dd>
                  </div>
                ))}
              </dl>
              {submission.status === 'pending' ? (
                <Decision submission={submission} />
              ) : submission.rejection_reason ? (
                <p className="text-sm text-muted-foreground">
                  Rejected: {submission.rejection_reason}
                </p>
              ) : null}
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  )
}
