"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { toast } from 'sonner';
import { 
  Star, 
  StarHalf, 
  User, 
  Calendar,
  DollarSign,
  CheckCircle,
  AlertCircle,
  Send,
  ShoppingCart,
  Store
} from 'lucide-react';

const reviewSchema = z.object({
  rating: z.number().min(1, 'Please select a rating').max(5, 'Rating cannot be more than 5'),
  comment: z.string().min(10, 'Please provide at least 10 characters').max(500, 'Comment must be less than 500 characters'),
});

type ReviewForm = z.infer<typeof reviewSchema>;

interface User {
  id: string;
  full_name: string;
  avatar_url?: string;
}

interface Trade {
  id: string;
  amount: number;
  status: string;
  created_at: string;
  buyer_id: string;
  seller_id: string;
  user_role: 'buyer' | 'seller';
}

interface ReviewFormComponentProps {
  trade: Trade;
  reviewee: User;
  onReviewSubmitted?: () => void;
  className?: string;
}

export default function ReviewFormComponent({ 
  trade, 
  reviewee, 
  onReviewSubmitted,
  className = ""
}: ReviewFormComponentProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hoveredRating, setHoveredRating] = useState(0);
  const router = useRouter();

  const form = useForm<ReviewForm>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 0,
      comment: '',
    },
  });

  const watchedRating = form.watch('rating');

  const onSubmit = async (data: ReviewForm) => {
    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reviewee_id: reviewee.id,
          rating: data.rating,
          comment: data.comment,
          trade_id: trade.id,
          review_type: trade.user_role === 'buyer' ? 'seller' : 'buyer', // Type of person being reviewed
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.error || 'Failed to submit review');
        return;
      }

      if (result.success) {
        toast.success('Review submitted successfully!');
        form.reset();
        onReviewSubmitted?.();
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (rating: number, interactive: boolean = false) => {
    const stars = [];
    const displayRating = interactive ? (hoveredRating || watchedRating) : rating;
    
    for (let i = 1; i <= 5; i++) {
      const isFilled = i <= displayRating;
      const isHalf = !isFilled && i - 0.5 <= displayRating;
      
      stars.push(
        <motion.button
          key={i}
          type="button"
          disabled={!interactive}
          whileHover={interactive ? { scale: 1.1 } : {}}
          whileTap={interactive ? { scale: 0.9 } : {}}
          onClick={() => interactive && form.setValue('rating', i)}
          onMouseEnter={() => interactive && setHoveredRating(i)}
          onMouseLeave={() => interactive && setHoveredRating(0)}
          className={`${interactive ? 'cursor-pointer' : 'cursor-default'} transition-colors`}
        >
          {isHalf ? (
            <StarHalf 
              className={`w-6 h-6 ${
                displayRating > 0 ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
              }`} 
            />
          ) : (
            <Star 
              className={`w-6 h-6 ${
                isFilled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
              }`} 
            />
          )}
        </motion.button>
      );
    }
    
    return stars;
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const getRoleIcon = (role: 'buyer' | 'seller') => {
    return role === 'buyer' ? (
      <ShoppingCart className="w-4 h-4" />
    ) : (
      <Store className="w-4 h-4" />
    );
  };

  const getOtherRole = (userRole: 'buyer' | 'seller') => {
    return userRole === 'buyer' ? 'seller' : 'buyer';
  };

  return (
    <div className={className}>
      <Card className="shadow-lg">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-500" />
            Review Your Trading Experience
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Trade Summary */}
          <div className="p-4 rounded-lg bg-muted/50">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Trade completed on {formatDate(trade.created_at)}
                </span>
              </div>
              <Badge variant="outline" className="flex items-center gap-1">
                {getRoleIcon(trade.user_role)}
                You were the {trade.user_role}
              </Badge>
            </div>
            
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">{formatAmount(trade.amount)} USDT</span>
            </div>
          </div>

          {/* Reviewee Info */}
          <div className="flex items-center gap-4 p-4 border rounded-lg">
            <Avatar className="w-12 h-12">
              <AvatarImage src={reviewee.avatar_url} alt={reviewee.full_name} />
              <AvatarFallback className="bg-primary/10">
                {getInitials(reviewee.full_name)}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <h3 className="text-lg font-semibold">{reviewee.full_name}</h3>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="flex items-center gap-1">
                  {getRoleIcon(getOtherRole(trade.user_role))}
                  {getOtherRole(trade.user_role).charAt(0).toUpperCase() + getOtherRole(trade.user_role).slice(1)}
                </Badge>
              </div>
            </div>
          </div>

          {/* Review Form */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="rating"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">
                      How would you rate this {getOtherRole(trade.user_role)}?
                    </FormLabel>
                    <FormControl>
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          {renderStars(field.value, true)}
                        </div>
                        {(hoveredRating || watchedRating) > 0 && (
                          <span className="ml-2 text-sm text-muted-foreground">
                            ({hoveredRating || watchedRating}/5 stars)
                          </span>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="comment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">
                      Share your experience
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder={`Tell others about your experience trading with ${reviewee.full_name}. Was communication good? Was the transaction smooth?`}
                        className="min-h-[120px] resize-none"
                        maxLength={500}
                      />
                    </FormControl>
                    <div className="flex items-center justify-between">
                      <FormMessage />
                      <span className="text-xs text-muted-foreground">
                        {field.value?.length || 0}/500 characters
                      </span>
                    </div>
                  </FormItem>
                )}
              />

              <div className="flex items-center gap-3 p-3 border border-blue-200 rounded-lg bg-blue-50 dark:bg-blue-950/30 dark:border-blue-800">
                <AlertCircle className="flex-shrink-0 w-4 h-4 text-blue-600 dark:text-blue-400" />
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  Reviews are public and help build trust in the community. Please be honest and constructive.
                </p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Button
                  type="submit"
                  disabled={isSubmitting || watchedRating === 0}
                  className="w-full h-12 text-base font-semibold"
                  size="lg"
                >
                  {isSubmitting ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-current rounded-full border-t-transparent animate-spin" />
                      <span>Submitting Review...</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Send className="w-4 h-4" />
                      <span>Submit Review</span>
                    </div>
                  )}
                </Button>
              </motion.div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
