"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Star, 
  MessageSquare, 
  Calendar,
  TrendingUp,
  MoreHorizontal,
  ShoppingCart,
  Store,
  Filter,
  SortAsc,
  ChevronDown,
  Users
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Review {
  id: string;
  rating: number;
  comment: string;
  review_type?: 'buyer' | 'seller';
  created_at: string;
  updated_at?: string;
  reviewer: {
    id: string;
    full_name: string;
    avatar_url?: string;
  };
  reviewee: {
    id: string;
    full_name: string;
    avatar_url?: string;
  };
  trade?: {
    id: string;
    amount: number;
    status: string;
    created_at: string;
  };
}

interface ReviewsListProps {
  userId: string;
  title?: string;
  showFilters?: boolean;
  limit?: number;
  className?: string;
}

type SortOption = 'newest' | 'oldest' | 'highest_rated' | 'lowest_rated';
type FilterOption = 'all' | 'buyer' | 'seller';

export default function ReviewsList({ 
  userId, 
  title = "Reviews",
  showFilters = true,
  limit,
  className = ""
}: ReviewsListProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  
  // Filters and sorting
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [filterBy, setFilterBy] = useState<FilterOption>('all');
  
  // Statistics
  const [statistics, setStatistics] = useState({
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: [0, 0, 0, 0, 0],
  });

  const fetchReviews = async (isLoadMore = false) => {
    try {
      if (isLoadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setOffset(0);
      }

      const currentOffset = isLoadMore ? offset : 0;
      const params = new URLSearchParams({
        reviewee_id: userId,
        limit: (limit || 10).toString(),
        offset: currentOffset.toString(),
      });

      if (filterBy !== 'all') {
        params.append('review_type', filterBy);
      }

      const response = await fetch(`/api/reviews/seller/${userId}?${params}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch reviews');
      }

      if (result.success) {
        const newReviews = result.data.reviews || [];
        
        if (isLoadMore) {
          setReviews(prev => [...prev, ...newReviews]);
          setOffset(currentOffset + newReviews.length);
        } else {
          setReviews(newReviews);
          setOffset(newReviews.length);
        }
        
        setTotal(result.data.total || 0);
        setHasMore(result.data.hasMore || false);
        
        if (result.data.statistics) {
          setStatistics(result.data.statistics);
        }
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch reviews');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [userId, filterBy, sortBy]);

  const sortedReviews = [...reviews].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      case 'oldest':
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      case 'highest_rated':
        return b.rating - a.rating;
      case 'lowest_rated':
        return a.rating - b.rating;
      default:
        return 0;
    }
  });

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
        }`}
      />
    ));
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
    const now = new Date();
    const date = new Date(dateString);
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) {
      return 'Today';
    } else if (diffInDays === 1) {
      return 'Yesterday';
    } else if (diffInDays < 7) {
      return `${diffInDays} days ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    }
  };

  const getRoleIcon = (role?: 'buyer' | 'seller') => {
    if (!role) return <Users className="w-3 h-3" />;
    return role === 'buyer' ? (
      <ShoppingCart className="w-3 h-3" />
    ) : (
      <Store className="w-3 h-3" />
    );
  };

  const getRoleBadgeColor = (role?: 'buyer' | 'seller') => {
    if (!role) return 'secondary';
    return role === 'buyer' ? 'default' : 'outline';
  };

  if (loading) {
    return (
      <div className={className}>
        <Card>
          <CardHeader>
            <Skeleton className="w-32 h-6" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="space-y-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="w-24 h-4" />
                    <Skeleton className="w-16 h-3" />
                  </div>
                </div>
                <Skeleton className="w-full h-16" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className={className}>
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-destructive">{error}</p>
            <Button 
              variant="outline" 
              className="mt-4" 
              onClick={() => fetchReviews()}
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              {title}
              {total > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {total}
                </Badge>
              )}
            </CardTitle>
            
            {showFilters && total > 0 && (
              <div className="flex items-center gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-8">
                      <Filter className="w-3 h-3 mr-1" />
                      {filterBy === 'all' ? 'All' : filterBy === 'buyer' ? 'As Buyer' : 'As Seller'}
                      <ChevronDown className="w-3 h-3 ml-1" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setFilterBy('all')}>
                      All Reviews
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setFilterBy('buyer')}>
                      As Buyer
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setFilterBy('seller')}>
                      As Seller
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-8">
                      <SortAsc className="w-3 h-3 mr-1" />
                      Sort
                      <ChevronDown className="w-3 h-3 ml-1" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setSortBy('newest')}>
                      Newest First
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortBy('oldest')}>
                      Oldest First
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortBy('highest_rated')}>
                      Highest Rated
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortBy('lowest_rated')}>
                      Lowest Rated
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>

          {/* Statistics Summary */}
          {statistics.totalReviews > 0 && (
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="font-medium">{statistics.averageRating.toFixed(1)}</span>
                <span>({statistics.totalReviews} reviews)</span>
              </div>
            </div>
          )}
        </CardHeader>

        <CardContent>
          {sortedReviews.length === 0 ? (
            <div className="py-8 text-center">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="mb-2 text-lg font-semibold">No reviews yet</h3>
              <p className="text-muted-foreground">
                Reviews will appear here after completed trades.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <AnimatePresence>
                {sortedReviews.map((review, index) => (
                  <motion.div
                    key={review.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="pb-6 border-b border-border last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-start gap-4">
                      <Avatar className="w-10 h-10">
                        <AvatarImage 
                          src={review.reviewer.avatar_url} 
                          alt={review.reviewer.full_name} 
                        />
                        <AvatarFallback className="bg-primary/10">
                          {getInitials(review.reviewer.full_name)}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <h4 className="font-semibold">{review.reviewer.full_name}</h4>
                            {review.review_type && (
                              <Badge 
                                variant={getRoleBadgeColor(review.review_type)} 
                                className="flex items-center h-5 gap-1 px-2 text-xs"
                              >
                                {getRoleIcon(review.review_type)}
                                {review.review_type}
                              </Badge>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="w-3 h-3" />
                            {formatDate(review.created_at)}
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          {renderStars(review.rating)}
                          <span className="ml-2 text-sm font-medium">
                            {review.rating}/5
                          </span>
                        </div>

                        <p className="leading-relaxed text-muted-foreground">
                          {review.comment}
                        </p>

                        {review.trade && (
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <TrendingUp className="w-3 h-3" />
                            <span>
                              Trade: ${review.trade.amount.toLocaleString()} USDT
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {hasMore && (
                <div className="pt-4 text-center">
                  <Button
                    variant="outline"
                    onClick={() => fetchReviews(true)}
                    disabled={loadingMore}
                  >
                    {loadingMore ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-current rounded-full border-t-transparent animate-spin" />
                        Loading...
                      </div>
                    ) : (
                      'Load More Reviews'
                    )}
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
