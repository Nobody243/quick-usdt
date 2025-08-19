'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AdsService } from '@/lib/services/ads'
import { AuthService } from '@/lib/services/auth'
import Link from 'next/link'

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
  profiles?: {
    username: string
    rating: number
    total_trades: number
  }
}

export default function EditAdPage() {
  const router = useRouter()
  const params = useParams()
  const adId = params.id as string

  const [ad, setAd] = useState<Ad | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    amount: '',
    price_usdt: '',
    payment_methods: [] as string[],
    type: 'buy' as 'buy' | 'sell',
    is_sponsored: false,
  })

  const paymentMethods = [
    'Bank Transfer',
    'PayPal',
    'Cash App',
    'Zelle',
    'Venmo',
    'Wire Transfer',
    'Cash in Person',
  ]

  useEffect(() => {
    const loadAd = async () => {
      try {
        const currentUser = await AuthService.getCurrentUser()
        if (!currentUser) {
          router.push('/auth/sign-in')
          return
        }

        const ads = await AdsService.getAds({ limit: 1 })
        const foundAd = ads.find(a => a.id === adId)
        
        if (!foundAd) {
          setError('Ad not found')
          return
        }

        if (foundAd.user_id !== currentUser.id) {
          setError('You can only edit your own ads')
          return
        }

        setAd(foundAd)
        setFormData({
          title: foundAd.title,
          description: foundAd.description,
          amount: foundAd.amount.toString(),
          price_usdt: foundAd.price_usdt.toString(),
          payment_methods: foundAd.payment_methods,
          type: foundAd.type,
          is_sponsored: foundAd.is_sponsored,
        })
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load ad')
      } finally {
        setLoading(false)
      }
    }

    if (adId) {
      loadAd()
    }
  }, [adId, router])

  const handlePaymentMethodToggle = (method: string) => {
    setFormData(prev => ({
      ...prev,
      payment_methods: prev.payment_methods.includes(method)
        ? prev.payment_methods.filter(m => m !== method)
        : [...prev.payment_methods, method]
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (formData.payment_methods.length === 0) {
      setError('Please select at least one payment method')
      return
    }

    const amount = parseFloat(formData.amount)
    const price = parseFloat(formData.price_usdt)

    if (amount <= 0 || price <= 0) {
      setError('Amount and price must be greater than 0')
      return
    }

    setSaving(true)
    setError(null)

    try {
      await AdsService.updateAd(adId, {
        title: formData.title,
        description: formData.description,
        amount,
        price_usdt: price,
        payment_methods: formData.payment_methods,
        type: formData.type,
        is_sponsored: formData.is_sponsored,
      })

      router.push('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update ad')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl">
          <div className="flex items-center justify-center">
            <div className="text-lg">Loading ad...</div>
          </div>
        </div>
      </div>
    )
  }

  if (error && !ad) {
    return (
      <div className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl">
          <div className="text-center">
            <div className="rounded-md bg-red-50 p-4 dark:bg-red-900/20">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
            <Button asChild className="mt-4">
              <Link href="/dashboard">Back to Dashboard</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">
            ← Back to Dashboard
          </Link>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
            Edit Ad
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Update your trading advertisement
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Ad Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="rounded-md bg-red-50 p-4 dark:bg-red-900/20">
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Fast USDT Trade - Bank Transfer"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData(prev => ({ ...prev, title: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  className="min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  placeholder="Describe your trade requirements..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData(prev => ({ ...prev, description: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="type">Trade Type</Label>
                  <select
                    id="type"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    value={formData.type}
                    onChange={(e) =>
                      setFormData(prev => ({ ...prev, type: e.target.value as 'buy' | 'sell' }))
                    }
                  >
                    <option value="buy">Buying USDT</option>
                    <option value="sell">Selling USDT</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Amount (USD)</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="5000"
                    min="1"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData(prev => ({ ...prev, amount: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="price_usdt">Price per USDT (USD)</Label>
                <Input
                  id="price_usdt"
                  type="number"
                  placeholder="0.995"
                  min="0.01"
                  step="0.001"
                  value={formData.price_usdt}
                  onChange={(e) =>
                    setFormData(prev => ({ ...prev, price_usdt: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="space-y-3">
                <Label>Payment Methods</Label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {paymentMethods.map((method) => (
                    <label
                      key={method}
                      className="flex items-center space-x-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={formData.payment_methods.includes(method)}
                        onChange={() => handlePaymentMethodToggle(method)}
                        className="rounded border-gray-300"
                      />
                      <span className="text-sm">{method}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="is_sponsored"
                  checked={formData.is_sponsored}
                  onChange={(e) =>
                    setFormData(prev => ({ ...prev, is_sponsored: e.target.checked }))
                  }
                  className="rounded border-gray-300"
                />
                <Label htmlFor="is_sponsored">
                  Sponsored Ad (appears at top of listings)
                </Label>
              </div>

              <div className="flex gap-4">
                <Button type="submit" disabled={saving} className="flex-1">
                  {saving ? 'Updating...' : 'Update Ad'}
                </Button>
                <Button type="button" variant="outline" asChild>
                  <Link href="/dashboard">Cancel</Link>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
