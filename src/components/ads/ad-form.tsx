'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CreateAdForm } from '@/types'

interface AdFormProps {
  onSubmit: (data: CreateAdForm) => void
  isLoading?: boolean
}

export function AdForm({ onSubmit, isLoading = false }: AdFormProps) {
  const [formData, setFormData] = useState<CreateAdForm>({
    title: '',
    description: '',
    type: 'buy',
    amount: 0,
    price_usdt: 0,
    payment_methods: [],
    is_sponsored: false,
  })

  const paymentMethods = [
    'Bank Transfer',
    'PayPal',
    'Wise',
    'Revolut',
    'SEPA',
    'Zelle',
    'Cash App',
    'Venmo',
  ]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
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
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Create New Ad</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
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

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="type">Trade Type</Label>
              <select
                id="type"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              {paymentMethods.map((method) => (
                <label
                  key={method}
                  className={`flex items-center space-x-2 p-2 border rounded cursor-pointer transition-colors ${
                    formData.payment_methods.includes(method)
                      ? 'bg-primary/10 border-primary'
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
            {formData.payment_methods.length === 0 && (
              <p className="text-sm text-red-600">Please select at least one payment method</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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

          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || formData.payment_methods.length === 0}
          >
            {isLoading ? 'Creating Ad...' : 'Create Ad'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
