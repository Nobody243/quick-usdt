"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRequireAuth } from '@/lib/auth/routeGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  ArrowLeft, 
  Plus, 
  X, 
  TrendingUp, 
  TrendingDown,
  DollarSign,
  AlertCircle,
  CreditCard
} from 'lucide-react';
import Link from 'next/link';

const createAdSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title must be less than 100 characters'),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
  type: z.enum(['buy', 'sell'], { message: 'Please select ad type' }),
  usdt_amount: z.number().min(1, 'USDT amount must be at least 1').max(1000000, 'USDT amount too large'),
  price_usd: z.number().min(0.0001, 'Price must be greater than 0').max(10, 'Price must be less than $10'),
  min_order: z.number().min(1, 'Minimum order must be at least $1'),
  max_order: z.number().min(1, 'Maximum order must be at least $1'),
  payment_methods: z.array(z.string()).min(1, 'At least one payment method is required'),
}).refine((data) => data.min_order <= data.max_order, {
  message: "Minimum order cannot be greater than maximum order",
  path: ["min_order"],
});

type CreateAdForm = z.infer<typeof createAdSchema>;

const PAYMENT_METHODS = [
  'Bank Transfer',
  'PayPal',
  'Zelle',
  'Cash App',
  'Venmo',
  'Wire Transfer',
  'Western Union',
  'MoneyGram',
  'Wise',
  'Revolut',
  'Skrill',
  'Neteller',
  'Perfect Money',
  'Payoneer',
  'Gift Cards',
  'Cash in Person',
  'Cryptocurrency',
  'Other'
];

export default function CreateAdPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useRequireAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedPaymentMethods, setSelectedPaymentMethods] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<CreateAdForm>({
    resolver: zodResolver(createAdSchema),
    defaultValues: {
      type: 'sell',
      payment_methods: []
    }
  });

  const adType = watch('type');
  const usdtAmount = watch('usdt_amount');
  const priceUsd = watch('price_usd');
  const minOrder = watch('min_order');
  const maxOrder = watch('max_order');

  const totalValue = usdtAmount && priceUsd ? (usdtAmount * priceUsd).toFixed(2) : '0.00';

  const addPaymentMethod = (method: string) => {
    if (!selectedPaymentMethods.includes(method)) {
      const newMethods = [...selectedPaymentMethods, method];
      setSelectedPaymentMethods(newMethods);
      setValue('payment_methods', newMethods);
    }
  };

  const removePaymentMethod = (method: string) => {
    const newMethods = selectedPaymentMethods.filter(m => m !== method);
    setSelectedPaymentMethods(newMethods);
    setValue('payment_methods', newMethods);
  };

  const onSubmit = async (data: CreateAdForm) => {
    try {
      setIsSubmitting(true);
      
      const response = await fetch('/api/ads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (response.ok) {
        toast.success('Ad created successfully!');
        router.push('/marketplace');
      } else {
        toast.error(result.error || 'Failed to create ad');
      }
    } catch (error) {
      console.error('Error creating ad:', error);
      toast.error('An error occurred while creating the ad');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || !user) {
  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 sm:mb-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <Link href="/marketplace">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Back to Marketplace</span>
                <span className="sm:hidden">Back</span>
              </Button>
            </Link>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Create Trading Ad</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Set up your USDT trading advertisement with competitive rates and terms
          </p>
        </motion.div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 sm:space-y-8">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 sm:gap-8">
            {/* Main Form */}
            <div className="xl:col-span-2 space-y-4 sm:space-y-6">
              {/* Ad Type */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5" />
                      Ad Type
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <label className="cursor-pointer">
                        <input
                          type="radio"
                          value="sell"
                          {...register('type')}
                          className="sr-only"
                        />
                        <div className={`p-4 border rounded-lg transition-all ${
                          adType === 'sell' 
                            ? 'border-red-500 bg-red-50 text-red-700' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}>
                          <div className="flex items-center justify-center mb-2">
                            <TrendingDown className="h-8 w-8" />
                          </div>
                          <h3 className="font-semibold text-center">Sell USDT</h3>
                          <p className="text-sm text-center text-muted-foreground mt-1">
                            I want to sell my USDT
                          </p>
                        </div>
                      </label>
                      
                      <label className="cursor-pointer">
                        <input
                          type="radio"
                          value="buy"
                          {...register('type')}
                          className="sr-only"
                        />
                        <div className={`p-4 border rounded-lg transition-all ${
                          adType === 'buy' 
                            ? 'border-green-500 bg-green-50 text-green-700' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}>
                          <div className="flex items-center justify-center mb-2">
                            <TrendingUp className="h-8 w-8" />
                          </div>
                          <h3 className="font-semibold text-center">Buy USDT</h3>
                          <p className="text-sm text-center text-muted-foreground mt-1">
                            I want to buy USDT
                          </p>
                        </div>
                      </label>
                    </div>
                    {errors.type && (
                      <p className="text-sm text-red-500 mt-2">{errors.type.message}</p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Basic Information */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Basic Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="title">Ad Title *</Label>
                      <Input
                        id="title"
                        placeholder="e.g., Quick USDT Sale - Bank Transfer"
                        {...register('title')}
                        className={errors.title ? 'border-red-500' : ''}
                      />
                      {errors.title && (
                        <p className="text-sm text-red-500 mt-1">{errors.title.message}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="description">Description (Optional)</Label>
                      <Textarea
                        id="description"
                        placeholder="Describe your trading terms, requirements, or any special instructions..."
                        rows={3}
                        {...register('description')}
                        className={errors.description ? 'border-red-500' : ''}
                      />
                      {errors.description && (
                        <p className="text-sm text-red-500 mt-1">{errors.description.message}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Trading Details */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Trading Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 p-4 sm:p-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="usdt_amount" className="text-sm">USDT Amount *</Label>
                        <Input
                          id="usdt_amount"
                          type="number"
                          step="0.01"
                          placeholder="1000"
                          {...register('usdt_amount', { valueAsNumber: true })}
                          className={`mt-1 ${errors.usdt_amount ? 'border-red-500' : ''}`}
                        />
                        {errors.usdt_amount && (
                          <p className="text-sm text-red-500 mt-1">{errors.usdt_amount.message}</p>
                        )}
                      </div>

                      <div>
                        <Label htmlFor="price_usd" className="text-sm">Price per USDT (USD) *</Label>
                        <Input
                          id="price_usd"
                          type="number"
                          step="0.0001"
                          placeholder="0.9950"
                          {...register('price_usd', { valueAsNumber: true })}
                          className={`mt-1 ${errors.price_usd ? 'border-red-500' : ''}`}
                        />
                        {errors.price_usd && (
                          <p className="text-sm text-red-500 mt-1">{errors.price_usd.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="min_order" className="text-sm">Minimum Order (USD) *</Label>
                        <Input
                          id="min_order"
                          type="number"
                          step="1"
                          placeholder="50"
                          {...register('min_order', { valueAsNumber: true })}
                          className={`mt-1 ${errors.min_order ? 'border-red-500' : ''}`}
                        />
                        {errors.min_order && (
                          <p className="text-sm text-red-500 mt-1">{errors.min_order.message}</p>
                        )}
                      </div>

                      <div>
                        <Label htmlFor="max_order" className="text-sm">Maximum Order (USD) *</Label>
                        <Input
                          id="max_order"
                          type="number"
                          step="1"
                          placeholder="5000"
                          {...register('max_order', { valueAsNumber: true })}
                          className={`mt-1 ${errors.max_order ? 'border-red-500' : ''}`}
                        />
                        {errors.max_order && (
                          <p className="text-sm text-red-500 mt-1">{errors.max_order.message}</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Payment Methods */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5" />
                      Payment Methods *
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Select onValueChange={addPaymentMethod}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select payment methods" />
                        </SelectTrigger>
                        <SelectContent>
                          {PAYMENT_METHODS.filter(method => !selectedPaymentMethods.includes(method)).map((method) => (
                            <SelectItem key={method} value={method}>
                              {method}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {selectedPaymentMethods.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {selectedPaymentMethods.map((method) => (
                          <Badge key={method} variant="secondary" className="px-3 py-1">
                            {method}
                            <button
                              type="button"
                              onClick={() => removePaymentMethod(method)}
                              className="ml-2 hover:text-red-500"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}

                    {errors.payment_methods && (
                      <p className="text-sm text-red-500">{errors.payment_methods.message}</p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Sidebar Summary */}
            <div className="xl:col-span-1 order-first xl:order-last">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="xl:sticky xl:top-8"
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg sm:text-xl">Ad Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 sm:space-y-4">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Type</span>
                        <Badge variant={adType === 'buy' ? 'default' : 'destructive'} className="text-xs">
                          {adType?.toUpperCase() || 'SELECT'}
                        </Badge>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">USDT Amount</span>
                        <span className="font-medium text-sm">
                          {usdtAmount ? `${usdtAmount.toLocaleString()} USDT` : '-'}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Price per USDT</span>
                        <span className="font-medium text-sm">
                          {priceUsd ? `$${priceUsd.toFixed(4)}` : '-'}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Total Value</span>
                        <span className="text-lg font-bold text-primary">
                          ${totalValue}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Order Limits</span>
                        <span className="text-sm">
                          {minOrder && maxOrder ? `$${minOrder.toLocaleString()} - $${maxOrder.toLocaleString()}` : '-'}
                        </span>
                      </div>
                      
                      <div>
                        <span className="text-sm text-muted-foreground">Payment Methods</span>
                        <div className="mt-2 space-y-1">
                          {selectedPaymentMethods.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {selectedPaymentMethods.map((method) => (
                                <Badge key={method} variant="outline" className="text-xs">
                                  {method}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <span className="text-sm text-muted-foreground">None selected</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t">
                      <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
                        <AlertCircle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                        <div className="text-xs text-blue-700">
                          <p className="font-medium mb-1">Safety Reminder</p>
                          <p>Always verify payment before releasing USDT. Use our escrow service for secure transactions.</p>
                        </div>
                      </div>
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={isSubmitting}
                      size="sm"
                    >
                      {isSubmitting ? (
                        <>
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2"
                          />
                          Creating Ad...
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4 mr-2" />
                          Create Ad
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
}
