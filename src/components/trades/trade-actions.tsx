'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { FlaskConical, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

import { advanceTrade, simulateCounterparty } from '@/lib/actions/trades'
import type { TradeAction } from '@/lib/data/types'
import { Button } from '@/components/ui/button'

const LABELS: Record<
  TradeAction,
  { label: string; done: string; variant: 'default' | 'buy' | 'outline' }
> = {
  mark_paid: {
    label: 'I have paid',
    done: 'Marked as paid',
    variant: 'default',
  },
  release: { label: 'Release USDT', done: 'USDT released', variant: 'buy' },
  cancel: {
    label: 'Cancel trade',
    done: 'Trade cancelled',
    variant: 'outline',
  },
}

interface TradeActionsProps {
  tradeId: string
  actions: TradeAction[]
  /** Demo mode: the other party's pending step can be simulated. */
  canSimulate: boolean
  /** Username of the party whose move it is, when it is not the viewer. */
  waitingOn: string | null
}

export function TradeActions({
  tradeId,
  actions,
  canSimulate,
  waitingOn,
}: TradeActionsProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function run(
    action: () => Promise<{ ok: boolean; error?: string }>,
    done: string
  ) {
    startTransition(async () => {
      const result = await action()
      if (!result.ok) {
        toast.error(result.error ?? 'Something went wrong.')
        return
      }
      toast.success(done)
      router.refresh()
    })
  }

  if (actions.length === 0 && !waitingOn) return null

  return (
    <div className="grid gap-3">
      {actions.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {actions.map((action) => (
            <Button
              key={action}
              variant={LABELS[action].variant}
              disabled={pending}
              onClick={() =>
                run(() => advanceTrade(tradeId, action), LABELS[action].done)
              }
            >
              {LABELS[action].label}
            </Button>
          ))}
          {pending ? (
            <Loader2 aria-label="Working" className="size-4 animate-spin" />
          ) : null}
        </div>
      ) : null}

      {waitingOn ? (
        <div className="grid gap-2 rounded-md border border-dashed p-3">
          <p className="text-sm text-muted-foreground">
            Waiting for{' '}
            <span className="font-medium text-foreground">{waitingOn}</span> to
            take the next step.
          </p>
          {canSimulate ? (
            <div>
              <Button
                variant="secondary"
                size="sm"
                disabled={pending}
                onClick={() =>
                  run(
                    () => simulateCounterparty(tradeId),
                    'Counterparty step simulated'
                  )
                }
              >
                <FlaskConical />
                Simulate their step (demo)
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
