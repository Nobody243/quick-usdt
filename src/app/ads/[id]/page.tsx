"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useRequireAuth } from '@/lib/auth/routeGuard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Star, 
  Shield, 
  Clock, 
  DollarSign,
  TrendingUp,
  TrendingDown,
  User,
  MessageCircle,
  Eye,
  Calendar
} from 'lucide-react';
interface Ad {
  id: string;
  title: string;
  description: string;
  type: 'buy' | 'sell';
  usdt_amount: number;
  price_usd: number;
  min_order: number;
  max_order: number;
  payment_methods: string[];
  status: string;
  created_at: string;
  seller: {
    id: string;
    full_name: string;
    avatar_url?: string;
    rating: number;
    total_trades: number;
    successful_trades: number;
    verified: boolean;
    trading_since: string;
  };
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

export default function AdDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useRequireAuth();
  const [ad, setAd] = useState<Ad | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchAd();
      fetchReviews();
    }
  }, [params.id]);

  const fetchAd = async () => {
    try {
      const response = await fetch(`/api/ads/${params.id}`);
      const data = await response.json();

      if (response.ok && data.success) {
        setAd(data.data);
      } else {
        toast.error('Ad not found');
        router.push('/marketplace');
      }
    } catch (error) {
      console.error('Error fetching ad:', error);
      toast.error('Failed to load ad');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await fetch(`/api/reviews/seller/${params.id}`);
      const data = await response.json();

      if (response.ok && data.success) {
        setReviews(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setReviewsLoading(false);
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
    if (!ad || ad.seller.total_trades === 0) return 100;
    return Math.round((ad.seller.successful_trades / ad.seller.total_trades) * 100);
  };

  const getTradingExperience = () => {
    if (!ad) return '0 years';
    const years = new Date().getFullYear() - new Date(ad.seller.trading_since).getFullYear();
    return years === 0 ? 'New trader' : `${years} year${years === 1 ? '' : 's'}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!ad) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Ad not found</h2>
          <p className="text-muted-foreground mb-4">The ad you're looking for doesn't exist.</p>
          <Link href="/marketplace">
            <Button>Back to Marketplace</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center gap-4 mb-4">
            <Link href="/marketplace">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Marketplace
              </Button>
            </Link>
            <Badge
              variant={ad.type === 'buy' ? 'default' : 'destructive'}
              className={`${ad.type === 'buy' ? 'bg-green-500 hover:bg-green-600' : ''}`}
            >
              {ad.type === 'buy' ? (
                <TrendingUp className="h-3 w-3 mr-1" />
              ) : (
                <TrendingDown className="h-3 w-3 mr-1" />
              )}
              {ad.type.toUpperCase()} ORDER
            </Badge>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Ad Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl sm:text-2xl">{ad.title}</CardTitle>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    Posted on {formatDate(ad.created_at)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {ad.description && (
                    <div>
                      <h3 className="font-semibold mb-2">Description</h3>
                      <p className="text-muted-foreground">{ad.description}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold mb-2">Trading Details</h3>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">USDT Amount:</span>
                            <span className="font-medium">{ad.usdt_amount.toLocaleString()} USDT</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Price per USDT:</span>
                            <span className="font-bold text-primary">${ad.price_usd.toFixed(4)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Total Value:</span>
                            <span className="font-bold">${(ad.usdt_amount * ad.price_usd).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Order Limits:</span>
                            <span>${ad.min_order.toLocaleString()} - ${ad.max_order.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold mb-2">Payment Methods</h3>
                        <div className="flex flex-wrap gap-2">
                          {ad.payment_methods.map((method) => (
                            <Badge key={method} variant="outline">
                              {method}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Reviews Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="h-5 w-5" />
                    Reviews ({reviews.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {reviewsLoading ? (
                    <div className="space-y-4">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="animate-pulse">
                          <div className="flex space-x-3">
                            <div className="w-10 h-10 bg-muted rounded-full" />
                            <div className="flex-1 space-y-2">
                              <div className="h-4 bg-muted rounded w-1/4" />
                              <div className="h-3 bg-muted rounded" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : reviews.length === 0 ? (
                    <div className="text-center py-8">
                      <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                      <p className="text-muted-foreground">No reviews yet</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {reviews.slice(0, 5).map((review) => (
                        <div key={review.id} className="space-y-2">
                          <div className="flex items-start gap-3">
                            <Avatar className="w-10 h-10">
                              <AvatarImage src={review.reviewer.avatar_url} />
                              <AvatarFallback>
                                {review.reviewer.full_name?.[0] || 'U'}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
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
                              <p className="text-muted-foreground">{review.comment}</p>
                            </div>
                          </div>
                          {reviews.indexOf(review) < reviews.length - 1 && (
                            <Separator className="my-4" />
                          )}
                        </div>
                      ))}
                      
                      {reviews.length > 5 && (
                        <Link href={`/seller/${ad.seller.id}/reviews`}>
                          <Button variant="outline" className="w-full">
                            <Eye className="h-4 w-4 mr-2" />
                            View All Reviews ({reviews.length})
                          </Button>
                        </Link>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Seller Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Seller Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={ad.seller.avatar_url} />
                      <AvatarFallback>
                        {ad.seller.full_name?.[0] || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold truncate">
                          {ad.seller.full_name || 'Anonymous'}
                        </h3>
                        {ad.seller.verified && (
                          <Badge variant="secondary" className="text-xs">
                            <Shield className="h-3 w-3 mr-1" />
                            Verified
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="text-sm font-medium">
                          {ad.seller.rating.toFixed(1)}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          ({ad.seller.total_trades} trades)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Success Rate:</span>
                      <span className="font-medium text-green-600">
                        {getSuccessRate()}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Trades:</span>
                      <span>{ad.seller.total_trades}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Experience:</span>
                      <span>{getTradingExperience()}</span>
                    </div>
                  </div>

                  <Separator />

                  {user && user.id !== ad.seller.id && (
                    <div className="space-y-3">
                      <Button className="w-full" size="lg">
                        <DollarSign className="h-4 w-4 mr-2" />
                        {ad.type === 'buy' ? 'Sell USDT' : 'Buy USDT'}
                      </Button>
                      
                      <Link href={`/seller/${ad.seller.id}/reviews`}>
                        <Button variant="outline" className="w-full">
                          <Eye className="h-4 w-4 mr-2" />
                          View All Reviews
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Market Price:</span>
                    <span className="font-medium">$1.0000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Your Price:</span>
                    <span className={`font-medium ${
                      ad.price_usd > 1 ? 'text-red-500' : 'text-green-500'
                    }`}>
                      ${ad.price_usd.toFixed(4)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Difference:</span>
                    <span className={`font-medium ${
                      ad.price_usd > 1 ? 'text-red-500' : 'text-green-500'
                    }`}>
                      {((ad.price_usd - 1) * 100).toFixed(2)}%
                    </span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
