"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { useRequireAuth } from '@/lib/auth/routeGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Loading } from '@/components/ui/loading';
import { ArrowLeft, Save, TrendingUp, TrendingDown } from 'lucide-react';

const adSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(100, 'Title must be less than 100 characters'),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
  type: z.enum(['buy', 'sell']),
  amount: z.number().min(1, 'Amount must be at least 1').max(1000000, 'Amount must be less than 1,000,000'),
  price: z.number().min(0.0001, 'Price must be at least 0.0001').max(10, 'Price must be less than 10'),
  min_order: z.number().min(1, 'Minimum order must be at least 1').max(100000, 'Minimum order must be less than 100,000'),
  max_order: z.number().min(1, 'Maximum order must be at least 1').max(1000000, 'Maximum order must be less than 1,000,000'),
  payment_methods: z.array(z.string()).min(1, 'At least one payment method is required').max(5, 'Maximum 5 payment methods allowed'),
});

type AdFormData = z.infer<typeof adSchema>;

const PAYMENT_METHODS = [
  'Bank Transfer',
  'PayPal',
  'Wise',
  'Cash App',
  'Venmo',
  'Zelle',
  'Western Union',
  'MoneyGram',
  'Skrill',
  'Neteller',
  'Perfect Money',
  'Revolut',
  'Other'
];

export default function EditAdPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useRequireAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const adId = params.id as string;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AdFormData>({
    resolver: zodResolver(adSchema),
  });

  const watchedType = watch('type');
  const watchedPaymentMethods = watch('payment_methods') || [];

  useEffect(() => {
    if (user && adId) {
      fetchAdDetails();
    }
  }, [user, adId]);

  const fetchAdDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/ads/${adId}`);
      const data = await response.json();

      if (response.ok && data.success) {
        const ad = data.data;
        
        // Check if user owns this ad
        if (ad.seller_id !== user?.id) {
          router.push('/marketplace');
          return;
        }

        // Populate form with ad data
        setValue('title', ad.title);
        setValue('description', ad.description || '');
        setValue('type', ad.type);
        setValue('amount', ad.usdt_amount || ad.amount);
        setValue('price', ad.price_usd || ad.price);
        setValue('min_order', ad.min_order || 50);
        setValue('max_order', ad.max_order || (ad.usdt_amount || ad.amount) * (ad.price_usd || ad.price));
        setValue('payment_methods', ad.payment_methods || ['Bank Transfer']);
      } else {
        console.error('Failed to fetch ad details:', data.error);
        router.push('/create-ad');
      }
    } catch (error) {
      console.error('Error fetching ad details:', error);
      router.push('/create-ad');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: AdFormData) => {
    try {
      setSubmitting(true);

      const response = await fetch(`/api/ads/${adId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: data.title,
          description: data.description,
          type: data.type,
          usdt_amount: data.amount,
          price_usd: data.price,
          min_order: data.min_order,
          max_order: data.max_order,
          payment_methods: data.payment_methods,
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        router.push('/create-ad');
      } else {
        console.error('Failed to update ad:', result.error);
        alert('Failed to update ad. Please try again.');
      }
    } catch (error) {
      console.error('Error updating ad:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const togglePaymentMethod = (method: string) => {
    const currentMethods = watchedPaymentMethods;
    const newMethods = currentMethods.includes(method)
      ? currentMethods.filter(m => m !== method)
      : [...currentMethods, method];
    setValue('payment_methods', newMethods);
  };

  if (authLoading || !user) {
    return <Loading />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container px-4 py-6 mx-auto sm:px-6 lg:px-8 sm:py-8">
          <div className="max-w-2xl mx-auto">
            <Loading />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container px-4 py-6 mx-auto sm:px-6 lg:px-8 sm:py-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <Button 
              variant="outline" 
              onClick={() => router.back()}
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-3xl font-bold mb-2">Edit Ad</h1>
            <p className="text-muted-foreground">
              Update your USDT trading advertisement
            </p>
          </motion.div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Basic Information */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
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
                      placeholder="Describe your trading preferences, requirements, or any additional information..."
                      rows={3}
                      {...register('description')}
                      className={errors.description ? 'border-red-500' : ''}
                    />
                    {errors.description && (
                      <p className="text-sm text-red-500 mt-1">{errors.description.message}</p>
                    )}
                  </div>

                  <div>
                    <Label>Trade Type *</Label>
                    <div className="flex gap-4 mt-2">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          value="buy"
                          {...register('type')}
                          className="text-green-600"
                        />
                        <Badge variant={watchedType === 'buy' ? 'default' : 'outline'} className="bg-green-500 hover:bg-green-600">
                          <TrendingUp className="w-3 h-3 mr-1" />
                          Buying USDT
                        </Badge>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          value="sell"
                          {...register('type')}
                          className="text-red-600"
                        />
                        <Badge variant={watchedType === 'sell' ? 'destructive' : 'outline'}>
                          <TrendingDown className="w-3 h-3 mr-1" />
                          Selling USDT
                        </Badge>
                      </label>
                    </div>
                    {errors.type && (
                      <p className="text-sm text-red-500 mt-1">{errors.type.message}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Pricing Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Pricing & Amount</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="amount">USDT Amount *</Label>
                      <Input
                        id="amount"
                        type="number"
                        step="0.01"
                        placeholder="e.g., 1000"
                        {...register('amount', { valueAsNumber: true })}
                        className={errors.amount ? 'border-red-500' : ''}
                      />
                      {errors.amount && (
                        <p className="text-sm text-red-500 mt-1">{errors.amount.message}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="price">Price per USDT (USD) *</Label>
                      <Input
                        id="price"
                        type="number"
                        step="0.0001"
                        placeholder="e.g., 1.0250"
                        {...register('price', { valueAsNumber: true })}
                        className={errors.price ? 'border-red-500' : ''}
                      />
                      {errors.price && (
                        <p className="text-sm text-red-500 mt-1">{errors.price.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="min_order">Minimum Order (USD) *</Label>
                      <Input
                        id="min_order"
                        type="number"
                        step="1"
                        placeholder="e.g., 50"
                        {...register('min_order', { valueAsNumber: true })}
                        className={errors.min_order ? 'border-red-500' : ''}
                      />
                      {errors.min_order && (
                        <p className="text-sm text-red-500 mt-1">{errors.min_order.message}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="max_order">Maximum Order (USD) *</Label>
                      <Input
                        id="max_order"
                        type="number"
                        step="1"
                        placeholder="e.g., 5000"
                        {...register('max_order', { valueAsNumber: true })}
                        className={errors.max_order ? 'border-red-500' : ''}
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
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Payment Methods *</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Select the payment methods you accept (max 5)
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {PAYMENT_METHODS.map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => togglePaymentMethod(method)}
                        className={`p-3 text-sm border rounded-lg transition-colors ${
                          watchedPaymentMethods.includes(method)
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'hover:bg-muted border-border'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                  {errors.payment_methods && (
                    <p className="text-sm text-red-500 mt-2">{errors.payment_methods.message}</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Submit Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Button 
                type="submit" 
                className="w-full" 
                size="lg"
                disabled={submitting}
              >
                <Save className="w-4 h-4 mr-2" />
                {submitting ? 'Updating Ad...' : 'Update Ad'}
              </Button>
            </motion.div>
          </form>
        </div>
      </div>
    </div>
  );
}
