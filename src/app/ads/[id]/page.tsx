'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { User } from '@/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AdsService } from '@/lib/services/ads'
import { AuthService } from '@/lib/services/auth'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { User as UserIcon, MessageCircle, Shield, Clock } from 'lucide-react'
interface Ad {
  id: string
  title: string
  description: string
  amount: number
  price_usdt: number
  payment_methods: string[]
  type: 'buy' | 'sell'
  is_sponsored: boolean
  status: 'active' | 'paused' | 'completed'
  created_at: string
  user_id: string
  user?: {
    id?: string
    username?: string
    rating?: number
    total_trades?: number
    avatar_url?: string
  }
}

export default function AdDetailPage() {
  const params = useParams()
  const adId = params.id as string

  const [ad, setAd] = useState<Ad | null>(null)
  const [currentUser, setCurrentUser] = useState<Partial<User> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadAdAndUser = async () => {
      try {
        // Load current user
        const authUser = await AuthService.getCurrentUser()
        // normalize minimal user shape expected by UI
        const au = authUser as { id?: string; email?: string } | null
        const minimalUser: Partial<User> | null = au
          ? { id: au.id, email: au.email }
          : null
        setCurrentUser(minimalUser)

        // Load ad details
        const ads = await AdsService.getAds({ limit: 100 })
        const foundAd = ads.find(a => a.id === adId)
        
        if (!foundAd) {
          setError('Ad not found')
          return
        }

        setAd(foundAd)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load ad')
      } finally {
        setLoading(false)
      }
    }

    if (adId) {
      loadAdAndUser()
    }
  }, [adId])

  if (loading) {
    return (
      <div className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-center justify-center">
            <div className="text-lg">Loading ad details...</div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !ad) {
    return (
      <div className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <div className="rounded-md bg-red-50 p-4 dark:bg-red-900/20">
              <p className="text-sm text-red-600 dark:text-red-400">
                {error || 'Ad not found'}
              </p>
            </div>
            <Button asChild className="mt-4">
              <Link href="/marketplace">Browse Marketplace</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const isOwner = currentUser && currentUser.id === ad.user_id
  const totalAmount = (ad.amount / ad.price_usdt).toFixed(2)

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <Link href="/marketplace" className="text-sm text-muted-foreground hover:text-foreground">
            ← Back to Marketplace
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Ad Details */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={ad.type === 'buy' ? 'success' : 'error'}
                      className="text-base px-3 py-1"
                    >
                      {ad.type === 'buy' ? 'BUYING' : 'SELLING'} USDT
                    </Badge>
                    {ad.is_sponsored && (
                      <Badge variant="warning">Sponsored</Badge>
                    )}
                    <Badge
                      variant={
                        ad.status === 'active'
                          ? 'success'
                          : ad.status === 'paused'
                          ? 'warning'
                          : 'secondary'
                      }
                    >
                      {ad.status}
                    </Badge>
                  </div>
                  {isOwner && (
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/ads/${ad.id}/edit`}>Edit</Link>
                    </Button>
                  )}
                </div>
                <CardTitle className="text-2xl">{ad.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg bg-muted p-4">
                    <div className="text-sm text-muted-foreground">Price per USDT</div>
                    <div className="text-2xl font-bold">${ad.price_usdt}</div>
                  </div>
                  <div className="rounded-lg bg-muted p-4">
                    <div className="text-sm text-muted-foreground">Total Amount</div>
                    <div className="text-2xl font-bold">${ad.amount.toLocaleString()}</div>
                  </div>
                </div>

                <div className="rounded-lg bg-muted p-4">
                  <div className="text-sm text-muted-foreground mb-2">USDT Amount</div>
                  <div className="text-xl font-semibold">{totalAmount} USDT</div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Description</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {ad.description}
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Payment Methods</h3>
                  <div className="flex flex-wrap gap-2">
                    {ad.payment_methods.map((method) => (
                      <Badge key={method} variant="secondary">
                        {method}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  Posted {formatDistanceToNow(new Date(ad.created_at))} ago
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Trader Info & Actions */}
          <div className="space-y-6">
            {/* Trader Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="h-5 w-5" />
                  Trader Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                    <UserIcon className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="font-semibold">
                      {ad.user?.username || 'Anonymous User'}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {ad.user?.total_trades || 0} trades completed
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Rating</span>
                    <span className="font-medium">
                      {ad.user?.rating || 0}/5 ⭐
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Total Trades</span>
                    <span className="font-medium">
                      {ad.user?.total_trades || 0}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-green-600">
                  <Shield className="h-4 w-4" />
                  Verified Trader
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            {!isOwner && ad.status === 'active' && (
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {currentUser ? (
                      <>
                        <Button className="w-full" size="lg">
                          <MessageCircle className="mr-2 h-4 w-4" />
                          Start Trade
                        </Button>
                        <p className="text-sm text-muted-foreground text-center">
                          Click to initiate a trade with this user
                        </p>
                      </>
                    ) : (
                      <>
                        <Button asChild className="w-full" size="lg">
                          <Link href="/auth/sign-in">
                            <MessageCircle className="mr-2 h-4 w-4" />
                            Sign In to Trade
                          </Link>
                        </Button>
                        <p className="text-sm text-muted-foreground text-center">
                          You need to sign in to start trading
                        </p>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {isOwner && (
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground text-center">
                      This is your ad
                    </p>
                    <div className="space-y-2">
                      <Button variant="outline" className="w-full" asChild>
                        <Link href={`/ads/${ad.id}/edit`}>Edit Ad</Link>
                      </Button>
                      <Button variant="outline" className="w-full" asChild>
                        <Link href="/dashboard">Go to Dashboard</Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Safety Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Safety Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-sm text-muted-foreground">
                  • Always verify payment before releasing USDT
                </div>
                <div className="text-sm text-muted-foreground">
                  • Use only the agreed payment method
                </div>
                <div className="text-sm text-muted-foreground">
                  • Report suspicious activity
                </div>
                <div className="text-sm text-muted-foreground">
                  • Keep all communication on platform
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
