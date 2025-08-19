'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, Filter, Plus } from 'lucide-react'
import { AdsService } from '@/lib/services/ads'
import { Ad } from '@/types'
import { AdCard } from '@/components/ads/ad-card'
import Link from 'next/link'

export default function AdsPage() {
  const [ads, setAds] = useState<Ad[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | 'buy' | 'sell'>('all')
  const [paymentFilter, setPaymentFilter] = useState<string>('')

  const loadAds = useCallback(async () => {
    try {
      setLoading(true)
      const adsData = await AdsService.getAds({
        type: typeFilter === 'all' ? undefined : typeFilter,
        limit: 20,
      })
      setAds(adsData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ads')
    } finally {
      setLoading(false)
    }
  }, [typeFilter])

  useEffect(() => {
    loadAds()
  }, [loadAds])

  const filteredAds = ads.filter((ad) => {
    const matchesSearch = searchTerm === '' || 
      (ad as { user?: { username?: string } }).user?.username?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesPayment = paymentFilter === '' || 
      ad.payment_methods?.some(method => 
        method.toLowerCase().includes(paymentFilter.toLowerCase())
      )
    
    return matchesSearch && matchesPayment
  })

  if (loading) {
    return (
      <div className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent motion-reduce:animate-[spin_1.5s_linear_infinite]" />
            <p className="mt-4 text-lg text-muted-foreground">Loading trades...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-lg text-red-600 dark:text-red-400">{error}</p>
            <Button onClick={loadAds} className="mt-4">
              Try Again
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container section-spacing">
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center fade-in-up">
          <h1 className="heading-xl mb-4">
            USDT Marketplace
          </h1>
          <p className="body-lg text-muted-foreground max-w-2xl mx-auto">
            Find the best rates and trusted traders for your USDT transactions
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="trading-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Search & Filter Trades</CardTitle>
              <Button asChild>
                <Link href="/create-ad">
                  <Plus className="mr-2 h-4 w-4" />
                  Create Ad
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search by username..." 
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'all' | 'buy' | 'sell')}
              >
                <option value="all">All Types</option>
                <option value="buy">Buying USDT</option>
                <option value="sell">Selling USDT</option>
              </select>
              <Input
                placeholder="Payment method..."
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
              />
              <Button onClick={loadAds}>
                <Filter className="mr-2 h-4 w-4" />
                Refresh
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Ads List */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">
              Available Trades ({filteredAds.length})
            </h2>
          </div>
          
          {filteredAds.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-lg text-muted-foreground">
                  No trades found matching your criteria.
                </p>
                <Button asChild className="mt-4">
                  <Link href="/create-ad">Create the first ad</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredAds.map((ad) => (
                <AdCard key={ad.id} ad={ad} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
