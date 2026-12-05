import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeftRight } from 'lucide-react'

import { requireUser } from '@/lib/auth'
import { getStore } from '@/lib/data'
import type { TradeDetail } from '@/lib/data/types'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { TradeList } from '@/components/trades/trade-list'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export const metadata: Metadata = { title: 'Trades' }

export default async function TradesPage() {
  const user = await requireUser('/trades')
  const trades = await getStore().listMyTrades()

  const groups: { value: string; label: string; trades: TradeDetail[] }[] = [
    {
      value: 'open',
      label: 'Open',
      trades: trades.filter(
        (t) => t.status === 'pending' || t.status === 'paid'
      ),
    },
    {
      value: 'completed',
      label: 'Completed',
      trades: trades.filter((t) => t.status === 'released'),
    },
    {
      value: 'cancelled',
      label: 'Cancelled',
      trades: trades.filter((t) => t.status === 'cancelled'),
    },
  ]

  return (
    <div className="container grid gap-6 py-10">
      <PageHeader
        eyebrow="Trades"
        title="Your trades"
        description="Every trade you have opened or received, newest first."
        actions={
          <Button asChild variant="outline">
            <Link href="/marketplace">Browse offers</Link>
          </Button>
        }
      />

      <Tabs defaultValue="open">
        <TabsList>
          {groups.map((group) => (
            <TabsTrigger key={group.value} value={group.value}>
              {group.label}
              <span className="num text-xs text-muted-foreground">
                {group.trades.length}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
        {groups.map((group) => (
          <TabsContent key={group.value} value={group.value}>
            {group.trades.length > 0 ? (
              <TradeList trades={group.trades} userId={user.id} />
            ) : (
              <EmptyState
                icon={ArrowLeftRight}
                title={`No ${group.label.toLowerCase()} trades`}
                description={
                  group.value === 'open'
                    ? 'Trades you open from the marketplace appear here until they are completed or cancelled.'
                    : undefined
                }
              />
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
