"use client";

import { useState, useEffect } from 'react';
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
  CreditCard,
  Edit,
  Trash2,
  Clock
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

interface UserAd {
  id: string;
  title: string;
  description: string;
  type: 'buy' | 'sell';
  amount: number;
  price: number;
  usdt_amount?: number;
  price_usd?: number;
  min_order?: number;
  max_order?: number;
  payment_methods?: string[];
  status: string;
  created_at: string;
}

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
  const [userAds, setUserAds] = useState<UserAd[]>([]);
  const [loadingAds, setLoadingAds] = useState(true);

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

  // Fetch user's ads
  useEffect(() => {
    if (user) {
      fetchUserAds();
    }
  }, [user]);

  const fetchUserAds = async () => {
    try {
      setLoadingAds(true);
      const response = await fetch('/api/my-ads');
      const data = await response.json();

      if (response.ok && data.success) {
        setUserAds(data.data || []);
      } else {
        console.error('Failed to fetch user ads:', data.error);
        setUserAds([]);
      }
    } catch (error) {
      console.error('Error fetching user ads:', error);
      setUserAds([]);
    } finally {
      setLoadingAds(false);
    }
  };

  const handleDeleteAd = async (adId: string) => {
    if (!confirm('Are you sure you want to delete this ad?')) {
      return;
    }

    try {
      const response = await fetch(`/api/my-ads?id=${adId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        toast.success('Ad deleted successfully');
        fetchUserAds(); // Refresh the list
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to delete ad');
      }
    } catch (error) {
      console.error('Error deleting ad:', error);
      toast.error('An error occurred while deleting the ad');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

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
      console.log('Form submitted with data:', data);
      
      const response = await fetch('/api/ads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        // Try to get error message from response
        try {
          const errorResult = await response.json();
          throw new Error(errorResult.error || `HTTP ${response.status}`);
        } catch {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
      }
      
      const result = await response.json();
      console.log('Response data:', result);

      if (result.success) {
        toast.success('Ad created successfully!');
        fetchUserAds(); // Refresh the user ads list
        // Reset form
        setValue('title', '');
        setValue('description', '');
        setValue('usdt_amount', 0);
        setValue('price_usd', 0);
        setValue('min_order', 0);
        setValue('max_order', 0);
        setValue('payment_methods', []);
        setSelectedPaymentMethods([]);
      } else {
        toast.error(result.error || 'Failed to create ad');
        console.error('API Error:', result);
      }
    } catch (error) {
      console.error('Error creating ad:', error);
      toast.error('An error occurred while creating the ad');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 rounded-full border-primary border-t-transparent animate-spin" />
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-6xl px-4 py-6 mx-auto sm:px-6 lg:px-8 sm:py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 sm:mb-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <Link href="/marketplace">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Back to Marketplace</span>
                <span className="sm:hidden">Back</span>
              </Button>
            </Link>
          </div>
          <h1 className="mb-2 text-2xl font-bold sm:text-3xl">Create Trading Ad</h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Set up your USDT trading advertisement with competitive rates and terms
          </p>
        </motion.div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 sm:space-y-8">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3 sm:gap-8">
            {/* Main Form */}
            <div className="space-y-4 xl:col-span-2 sm:space-y-6">
              {/* Ad Type */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5" />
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
                            <TrendingDown className="w-8 h-8" />
                          </div>
                          <h3 className="font-semibold text-center">Sell USDT</h3>
                          <p className="mt-1 text-sm text-center text-muted-foreground">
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
                            <TrendingUp className="w-8 h-8" />
                          </div>
                          <h3 className="font-semibold text-center">Buy USDT</h3>
                          <p className="mt-1 text-sm text-center text-muted-foreground">
                            I want to buy USDT
                          </p>
                        </div>
                      </label>
                    </div>
                    {errors.type && (
                      <p className="mt-2 text-sm text-red-500">{errors.type.message}</p>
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
                        <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>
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
                        <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>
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
                  <CardContent className="p-4 space-y-4 sm:p-6">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                          <p className="mt-1 text-sm text-red-500">{errors.usdt_amount.message}</p>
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
                          <p className="mt-1 text-sm text-red-500">{errors.price_usd.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                          <p className="mt-1 text-sm text-red-500">{errors.min_order.message}</p>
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
                          <p className="mt-1 text-sm text-red-500">{errors.max_order.message}</p>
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
                      <CreditCard className="w-5 h-5" />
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
                              <X className="w-3 h-3" />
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
            <div className="order-first xl:col-span-1 xl:order-last">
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
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Type</span>
                        <Badge variant={adType === 'buy' ? 'default' : 'destructive'} className="text-xs">
                          {adType?.toUpperCase() || 'SELECT'}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">USDT Amount</span>
                        <span className="text-sm font-medium">
                          {usdtAmount ? `${usdtAmount.toLocaleString()} USDT` : '-'}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Price per USDT</span>
                        <span className="text-sm font-medium">
                          {priceUsd ? `$${priceUsd.toFixed(4)}` : '-'}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Total Value</span>
                        <span className="text-lg font-bold text-primary">
                          ${totalValue}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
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
                      <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50">
                        <AlertCircle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                        <div className="text-xs text-blue-700">
                          <p className="mb-1 font-medium">Safety Reminder</p>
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
                            className="w-4 h-4 mr-2 border-2 border-current rounded-full border-t-transparent"
                          />
                          Creating Ad...
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4 mr-2" />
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

        {/* User's Existing Ads */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Your Active Ads ({userAds.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingAds ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="p-4 border rounded-lg">
                      <div className="space-y-3">
                        <div className="w-3/4 h-4 rounded bg-muted animate-pulse" />
                        <div className="w-1/2 h-3 rounded bg-muted animate-pulse" />
                        <div className="w-full h-3 rounded bg-muted animate-pulse" />
                        <div className="h-8 rounded bg-muted animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : userAds.length === 0 ? (
                <div className="py-8 text-center">
                  <DollarSign className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                  <h3 className="mb-2 text-lg font-semibold">No ads yet</h3>
                  <p className="text-muted-foreground">Your active ads will appear here after you create them.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {userAds.map((ad) => (
                    <motion.div
                      key={ad.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-4 border rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Badge
                            variant={ad.type === 'buy' ? 'default' : 'destructive'}
                            className={`${ad.type === 'buy' ? 'bg-green-500 hover:bg-green-600' : ''} text-xs`}
                          >
                            {ad.type === 'buy' ? (
                              <TrendingUp className="w-3 h-3 mr-1" />
                            ) : (
                              <TrendingDown className="w-3 h-3 mr-1" />
                            )}
                            {ad.type.toUpperCase()}
                          </Badge>
                          <div className="flex items-center text-xs text-muted-foreground">
                            <Clock className="w-3 h-3 mr-1" />
                            {formatDate(ad.created_at)}
                          </div>
                        </div>

                        <div>
                          <h3 className="font-semibold truncate">{ad.title}</h3>
                          {ad.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {ad.description}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Amount:</span>
                            <span className="font-medium">
                              {(ad.usdt_amount || ad.amount).toLocaleString()} USDT
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Price:</span>
                            <span className="font-medium">
                              ${(ad.price_usd || ad.price).toFixed(4)}
                            </span>
                          </div>
                          {(ad.min_order || ad.max_order) && (
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Limits:</span>
                              <span className="text-xs">
                                ${(ad.min_order || 50).toLocaleString()} - ${(ad.max_order || (ad.usdt_amount || ad.amount) * (ad.price_usd || ad.price)).toLocaleString()}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex gap-2 pt-2 border-t">
                          <Link href={`/edit-ad/${ad.id}`} className="flex-1">
                            <Button variant="outline" size="sm" className="w-full text-xs">
                              <Edit className="w-3 h-3 mr-1" />
                              Edit
                            </Button>
                          </Link>
                          <Button 
                            variant="destructive" 
                            size="sm" 
                            className="text-xs"
                            onClick={() => handleDeleteAd(ad.id)}
                          >
                            <Trash2 className="w-3 h-3 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
