'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { CreateAdForm } from '@/types'
import { AdsService } from '@/lib/services/ads'

const PAYMENT_METHODS = [
  'Bank Transfer',
  'PayPal',
  'Wise',
  'Revolut',
  'SEPA',
  'Zelle',
  'Cash App',
  'Venmo',
  'Western Union',
  'MoneyGram',
]

export default function CreateAdPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState<CreateAdForm>({
    title: '',
    description: '',
    type: 'buy',
    amount: 0,
    price_usdt: 0,
    payment_methods: [],
    is_sponsored: false,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (formData.payment_methods.length === 0) {
      setError('Please select at least one payment method')
      return
    }

    if (formData.price_usdt <= 0 || formData.amount <= 0) {
      setError('Price and amount must be greater than 0')
      return
    }

    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Title and description are required')
      return
    }

    setLoading(true)
    setError(null)

    try {
  await AdsService.createAd(formData)
  router.push('/marketplace')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create ad')
    } finally {
      setLoading(false)
    }
  }

  const togglePaymentMethod = (method: string) => {
    setFormData(prev => ({
      ...prev,
      payment_methods: prev.payment_methods.includes(method)
        ? prev.payment_methods.filter(m => m !== method)
        : [...prev.payment_methods, method]
    }))
  }

  return (
    <div className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Create New Ad
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Post your USDT trade offer to the marketplace
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Trade Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="rounded-md bg-red-50 p-4 dark:bg-red-900/20">
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="title">Ad Title</Label>
                <Input
                  id="title"
                  type="text"
                  placeholder="e.g., Fast USDT Trade - Bank Transfer"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData(prev => ({ ...prev, title: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="type">Trade Type</Label>
                  <select
                    id="type"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
                  <Label htmlFor="price_usdt">Price per USDT (USD)</Label>
                  <Input
                    id="price_usdt"
                    type="number"
                    step="0.001"
                    placeholder="0.995"
                    value={formData.price_usdt || ''}
                    onChange={(e) =>
                      setFormData(prev => ({ ...prev, price_usdt: parseFloat(e.target.value) || 0 }))
                    }
                    required
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="amount">Amount (USD)</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="1"
                    placeholder="1000"
                    value={formData.amount || ''}
                    onChange={(e) =>
                      setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label>Payment Methods</Label>
                <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
                  {PAYMENT_METHODS.map((method) => (
                    <label
                      key={method}
                      className={`flex cursor-pointer items-center space-x-2 rounded-lg border p-3 transition-colors ${
                        formData.payment_methods.includes(method)
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:bg-accent'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={formData.payment_methods.includes(method)}
                        onChange={() => togglePaymentMethod(method)}
                        className="sr-only"
                      />
                      <span className="text-sm">{method}</span>
                    </label>
                  ))}
                </div>
                
                {formData.payment_methods.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Selected methods:</p>
                    <div className="flex flex-wrap gap-1">
                      {formData.payment_methods.map((method: string) => (
                        <Badge key={method} variant="secondary">
                          {method}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {formData.payment_methods.length === 0 && (
                  <p className="text-sm text-red-600 dark:text-red-400">
                    Please select at least one payment method
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Describe your trade requirements and any important details..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData(prev => ({ ...prev, description: e.target.value }))
                  }
                  required
                />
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
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={loading || formData.payment_methods.length === 0}
                >
                  {loading ? 'Creating Ad...' : 'Create Ad'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
