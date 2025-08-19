'use client'

import { Ad } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Star } from 'lucide-react'
import Link from 'next/link'

interface AdCardProps {
  ad: Ad & {
    user?: {
      id: string
      username?: string
      avatar_url?: string
    }
  }
  showActions?: boolean
}

export function AdCard({ ad, showActions = true }: AdCardProps) {
  return (
    <Card className="relative">
      {ad.is_sponsored && (
        <div className="absolute -top-2 left-4 z-10">
          <Badge variant="info">Sponsored</Badge>
        </div>
      )}
      
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle
            className={`text-lg ${
              ad.type === 'buy' 
                ? 'text-green-600 dark:text-green-400' 
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {ad.type === 'buy' ? 'BUYING' : 'SELLING'} USDT
          </CardTitle>
          <div className="flex items-center space-x-1">
            <Star className="h-4 w-4 fill-current text-yellow-400" />
            <span className="text-sm font-medium">
              5.0
            </span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Rate (USD)</span>
            <span className="text-lg font-bold">${Number(ad.price_usdt).toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Amount</span>
            <span className="font-medium">${Number(ad.amount).toLocaleString()}</span>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">Payment Methods:</p>
          <div className="flex flex-wrap gap-1">
            {ad.payment_methods?.map((method) => (
              <Badge key={method} variant="secondary">
                {method}
              </Badge>
            ))}
          </div>
        </div>

        {ad.description && (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Description:</p>
            <p className="text-sm text-foreground line-clamp-2">{ad.description}</p>
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t">
          <div>
            <p className="font-medium">{ad.user?.username || 'Anonymous'}</p>
            <p className="text-sm text-muted-foreground">
              New Trader
            </p>
          </div>
          {showActions && (
            <Button size="sm" asChild>
              <Link href={`/ads/${ad.id}`}>Trade</Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
