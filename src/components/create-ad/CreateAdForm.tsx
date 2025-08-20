"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  TrendingUp, 
  TrendingDown,
  Plus
} from 'lucide-react';

const createAdSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title must be less than 100 characters'),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
  type: z.enum(['buy', 'sell'], { message: 'Please select ad type' }),
  usdt_amount: z.number().min(1, 'USDT amount must be at least 1').max(1000000, 'USDT amount too large'),
  price_usd: z.number().min(0.0001, 'Price must be greater than 0').max(10, 'Price must be less than $10'),
  min_order: z.number().min(1, 'Minimum order must be at least $1'),
  max_order: z.number().min(1, 'Maximum order must be at least $1'),
  payment_methods: z.array(z.string()).min(1, 'At least one payment method is required'),
  is_premium: z.boolean().optional(),
}).refine((data) => data.min_order <= data.max_order, {
  message: "Minimum order cannot be greater than maximum order",
  path: ["min_order"],
});

type CreateAdForm = z.infer<typeof createAdSchema>;

interface CreateAdFormProps {
  selectedPaymentMethods: string[];
  onPaymentMethodsChange: (methods: string[]) => void;
  onSuccess: () => void;
}

export default function CreateAdForm({ 
  selectedPaymentMethods, 
  onPaymentMethodsChange, 
  onSuccess 
}: CreateAdFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<CreateAdForm>({
    resolver: zodResolver(createAdSchema),
    defaultValues: {
      type: undefined,
      usdt_amount: undefined,
      price_usd: undefined,
      min_order: undefined,
      max_order: undefined,
      payment_methods: [],
      is_premium: false
    }
  });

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
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create ad');
      }

      const result = await response.json();
      console.log('Response data:', result);

      if (result.success) {
        toast.success('Ad created successfully!');
        onSuccess();
      } else {
        throw new Error(result.error || 'Failed to create ad');
      }
    } catch (error: any) {
      console.error('Error creating ad:', error);
      toast.error(error.message || 'Failed to create ad. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      <div className="space-y-6 xl:col-span-2">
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
                <Label htmlFor="title" className="text-sm">Ad Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Sell USDT - Fast & Secure"
                  {...register('title')}
                  className={`mt-1 ${errors.title ? 'border-red-500' : ''}`}
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="description" className="text-sm">Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Provide additional details about your trading preferences..."
                  rows={3}
                  {...register('description')}
                  className={`mt-1 resize-none ${errors.description ? 'border-red-500' : ''}`}
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="type" className="text-sm">Trade Type *</Label>
                <Select onValueChange={(value) => setValue('type', value as 'buy' | 'sell')}>
                  <SelectTrigger className={`mt-1 ${errors.type ? 'border-red-500' : ''}`}>
                    <SelectValue placeholder="Select whether you want to buy or sell USDT" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="buy">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span>Buy USDT</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="sell">
                      <div className="flex items-center gap-2">
                        <TrendingDown className="w-4 h-4 text-red-600" />
                        <span>Sell USDT</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                {errors.type && (
                  <p className="mt-1 text-sm text-red-500">{errors.type.message}</p>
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
      </div>

      {/* Submit Button */}
      <div className="xl:col-span-3">
        <Button 
          type="submit" 
          className="w-full" 
          disabled={isSubmitting}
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
      </div>
    </form>
  );
}
