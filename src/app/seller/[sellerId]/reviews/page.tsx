"use client";

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/auth/routeGuard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Star, 
  Shield, 
  Plus,
  TrendingUp,
  Calendar,
  MessageCircle,
  ThumbsUp,
  User
} from 'lucide-react';

interface Seller {
  id: string;
  full_name: string;
  avatar_url?: string;
  rating: number;
  total_trades: number;
  successful_trades: number;
  verified: boolean;
  trading_since: string;
}

interface Review {
  id: string;
  rating: number;
  comment: string;
  created_at: string;
  reviewer: {
    id: string;
    full_name: string;
    avatar_url?: string;
  };
}

export default function SellerReviewsPage() {
  const params = useParams();
  const { user } = useAuth();
  const [seller, setSeller] = useState<Seller | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newReview, setNewReview] = useState({
    rating: 5,
    comment: ''
  });

  useEffect(() => {
    if (params.sellerId) {
      fetchSellerAndReviews();
    }
  }, [params.sellerId]);

  const fetchSellerAndReviews = async () => {
    try {
      // Fetch seller info and reviews in parallel
      const [sellerResponse, reviewsResponse] = await Promise.all([
        fetch(`/api/users/${params.sellerId}`),
        fetch(`/api/reviews/seller/${params.sellerId}`)
      ]);

      if (sellerResponse.ok) {
        const sellerData = await sellerResponse.json();
        if (sellerData.success) {
          setSeller(sellerData.data);
        }
      }

      if (reviewsResponse.ok) {
        const reviewsData = await reviewsResponse.json();
        if (reviewsData.success && reviewsData.data) {
          const reviewsArray = reviewsData.data.reviews;
          setReviews(Array.isArray(reviewsArray) ? reviewsArray : []);
        } else {
          setReviews([]);
        }
      } else {
        setReviews([]);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!user) {
      toast.error('Please sign in to leave a review');
      return;
    }

    if (!newReview.comment.trim()) {
      toast.error('Please write a comment');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/reviews/simple', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reviewee_id: params.sellerId,
          rating: newReview.rating,
          comment: newReview.comment.trim(),
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Review submitted successfully!');
        setDialogOpen(false);
        setNewReview({ rating: 5, comment: '' });
        // Refresh reviews
        fetchSellerAndReviews();
      } else {
        toast.error(data.error || 'Failed to submit review');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getSuccessRate = () => {
    if (!seller || seller.total_trades === 0) return 100;
    return Math.round((seller.successful_trades / seller.total_trades) * 100);
  };

  const getTradingExperience = () => {
    if (!seller) return '0 years';
    const years = new Date().getFullYear() - new Date(seller.trading_since).getFullYear();
    return years === 0 ? 'New trader' : `${years} year${years === 1 ? '' : 's'}`;
  };

  const getRatingDistribution = () => {
    if (!Array.isArray(reviews) || reviews.length === 0) {
      return [0, 0, 0, 0, 0]; // Return empty distribution if no reviews
    }
    
    const distribution = [0, 0, 0, 0, 0]; // 1-5 stars
    reviews.forEach(review => {
      if (review.rating >= 1 && review.rating <= 5) {
        distribution[review.rating - 1]++;
      }
    });
    return distribution;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 rounded-full border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="mb-2 text-2xl font-bold">Seller not found</h2>
          <p className="mb-4 text-muted-foreground">The seller you're looking for doesn't exist.</p>
          <Link href="/marketplace">
            <Button>Back to Marketplace</Button>
          </Link>
        </div>
      </div>
    );
  }

  const ratingDistribution = getRatingDistribution();
  const safeReviews = Array.isArray(reviews) ? reviews : [];
  const canReview = user && user.id !== seller.id && !safeReviews.some(r => r.reviewer.id === user.id);

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-6xl px-4 py-6 mx-auto sm:px-6 lg:px-8 sm:py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <Link href="/marketplace">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Marketplace
              </Button>
            </Link>
            
            {canReview && (
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Write Review
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Write a Review</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="block mb-2 text-sm font-medium">Rating</label>
                      <div className="flex gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <button
                            key={i}
                            onClick={() => setNewReview(prev => ({ ...prev, rating: i + 1 }))}
                            className="p-1"
                          >
                            <Star
                              className={`h-6 w-6 ${
                                i < newReview.rating
                                  ? 'text-yellow-500 fill-current'
                                  : 'text-gray-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block mb-2 text-sm font-medium">Comment</label>
                      <Textarea
                        value={newReview.comment}
                        onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                        placeholder="Share your experience with this seller..."
                        rows={4}
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => setDialogOpen(false)}
                        disabled={submitting}
                      >
                        Cancel
                      </Button>
                      <Button onClick={handleSubmitReview} disabled={submitting}>
                        {submitting ? 'Submitting...' : 'Submit Review'}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Seller Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6"
          >
            <Card>
              <CardHeader>
                <CardTitle>Seller Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={seller.avatar_url} />
                    <AvatarFallback className="text-lg">
                      {seller.full_name?.[0] || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold truncate">
                        {seller.full_name || 'Anonymous'}
                      </h3>
                      {seller.verified && (
                        <Badge variant="secondary" className="text-xs">
                          <Shield className="w-3 h-3 mr-1" />
                          Verified
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className="font-medium">
                          {seller.rating.toFixed(1)}
                        </span>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        ({safeReviews.length} reviews)
                      </span>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Success Rate:</span>
                    <span className="font-medium text-green-600">
                      {getSuccessRate()}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Trades:</span>
                    <span>{seller.total_trades}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Experience:</span>
                    <span>{getTradingExperience()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Member Since:</span>
                    <span>{formatDate(seller.trading_since)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Rating Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Rating Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[5, 4, 3, 2, 1].map((rating) => {
                  const count = ratingDistribution[rating - 1];
                  const percentage = safeReviews.length > 0 ? (count / safeReviews.length) * 100 : 0;
                  
                  return (
                    <div key={rating} className="flex items-center gap-2">
                      <span className="w-3 text-sm">{rating}</span>
                      <Star className="w-4 h-4 text-yellow-500 fill-current" />
                      <div className="flex-1 h-2 rounded-full bg-muted">
                        <div
                          className="h-2 transition-all duration-300 bg-yellow-500 rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="w-8 text-sm text-muted-foreground">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>

          {/* Reviews */}
          <div className="space-y-6 lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageCircle className="w-5 h-5" />
                    Reviews ({safeReviews.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {safeReviews.length === 0 ? (
                    <div className="py-12 text-center">
                      <MessageCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                      <h3 className="mb-2 text-lg font-medium">No reviews yet</h3>
                      <p className="text-muted-foreground">
                        Be the first to review this seller!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {safeReviews.map((review, index) => (
                        <motion.div
                          key={review.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 * index }}
                          className="space-y-3"
                        >
                          <div className="flex items-start gap-3">
                            <Avatar className="w-10 h-10">
                              <AvatarImage src={review.reviewer.avatar_url} />
                              <AvatarFallback>
                                {review.reviewer.full_name?.[0] || 'U'}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-medium">
                                  {review.reviewer.full_name || 'Anonymous'}
                                </span>
                                <div className="flex items-center">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`h-4 w-4 ${
                                        i < review.rating
                                          ? 'text-yellow-500 fill-current'
                                          : 'text-gray-300'
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className="text-sm text-muted-foreground">
                                  {formatDate(review.created_at)}
                                </span>
                              </div>
                              <p className="leading-relaxed text-muted-foreground">
                                {review.comment}
                              </p>
                            </div>
                          </div>
                          {index < safeReviews.length - 1 && (
                            <Separator className="my-4" />
                          )}
                        </motion.div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
