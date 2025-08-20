'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AdsService } from '@/lib/services/ads'
import { AuthService } from '@/lib/services/auth'
import { motion } from 'framer-motion'
import EditAdHeader from '@/components/ads/EditAdHeader'
import BasicAdForm from '@/components/ads/BasicAdForm'
import PaymentMethods from '@/components/ads/PaymentMethods'
import PremiumAdOptions from '@/components/ads/PremiumAdOptions'
import FormActions from '@/components/ads/FormActions'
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

interface FormData {
  title: string
  description: string
  amount: string
  price_usdt: string
  type: 'buy' | 'sell'
  is_premium: boolean
}

export default function EditAdPage() {
  const router = useRouter()
  const params = useParams()
  const adId = params.id as string

  const [ad, setAd] = useState<Ad | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedMethods, setSelectedMethods] = useState<string[]>([])
  
  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    amount: '',
    price_usdt: '',
    type: 'buy',
    is_premium: false,
  })

  const paymentMethodsMap = {
    'Bank Transfer': 'bank_transfer',
    'PayPal': 'paypal', 
    'Cash App': 'cashapp',
    'Zelle': 'zelle',
    'Venmo': 'venmo',
    'Wire Transfer': 'bank_transfer',
    'Cash in Person': 'crypto',
  }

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
          type: foundAd.type,
          is_premium: foundAd.is_sponsored,
        })
        
        // Map payment methods to component format
        const mappedMethods = foundAd.payment_methods.map((method: string) => 
          Object.entries(paymentMethodsMap).find(([key]) => key === method)?.[1] || 'bank_transfer'
        )
        setSelectedMethods(mappedMethods)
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
    // This function is no longer needed as we use selectedMethods state directly
    // Keeping for compatibility but not using
  }

  const handleSubmit = async () => {
    if (selectedMethods.length === 0) {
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
      // Convert component payment methods back to service format
      const serviceMethods = selectedMethods.map(methodId => 
        Object.keys(paymentMethodsMap).find(key => paymentMethodsMap[key as keyof typeof paymentMethodsMap] === methodId) || 'Bank Transfer'
      )

      await AdsService.updateAd(adId, {
        title: formData.title,
        description: formData.description,
        amount,
        price_usdt: price,
        payment_methods: serviceMethods,
        type: formData.type,
        is_sponsored: formData.is_premium,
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
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 border-2 rounded-full border-primary border-t-transparent animate-spin" />
          <span>Loading ad data...</span>
        </div>
      </div>
    )
  }

  if (error && !ad) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="max-w-md text-center">
          <div className="p-4 mb-4 rounded-md bg-red-50 dark:bg-red-900/20">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
          <Link href="/dashboard" className="inline-block px-4 py-2 text-white rounded-md bg-primary hover:bg-primary/90">
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container max-w-4xl px-4 py-6 mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <EditAdHeader />

          <Card>
            <CardHeader>
              <CardTitle>Ad Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {error && (
                <div className="p-4 rounded-md bg-red-50 dark:bg-red-900/20">
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              <BasicAdForm formData={formData} setFormData={setFormData} />
              
              <PaymentMethods 
                selectedMethods={selectedMethods} 
                setSelectedMethods={setSelectedMethods} 
              />
              
              <PremiumAdOptions formData={formData} setFormData={setFormData} />
              
              <FormActions 
                isLoading={saving}
                formData={formData}
                selectedMethods={selectedMethods}
                onSubmit={handleSubmit}
              />
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
