"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRequireAuth } from '@/lib/auth/routeGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loading } from '@/components/ui/loading';
import Link from 'next/link';
import { 
  Search, 
  Plus, 
  TrendingUp, 
  TrendingDown,
  Clock,
  Star,
  User,
  DollarSign
} from 'lucide-react';

interface Ad {
  id: string;
  title: string;
  description: string;
  type: 'buy' | 'sell';
  // Support both old and new schema columns
  amount: number; // USDT amount (old schema)
  price: number; // Price per USDT (old schema)
  usdt_amount?: number; // USDT amount (new schema)
  price_usd?: number; // Price per USDT (new schema)
  min_order?: number; // Minimum order (new schema)
  max_order?: number; // Maximum order (new schema)
  payment_methods?: string[]; // Payment methods (new schema)
  created_at: string;
  seller_id: string;
  seller?: {
    id: string;
    full_name: string;
    avatar_url?: string;
    rating: number;
    total_trades: number;
    successful_trades: number;
    verified: boolean;
    trading_since: string;
  };
  user_profiles?: {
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

export default function MarketplacePage() {
  const { user, loading: authLoading } = useRequireAuth();
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'buy' | 'sell'>('all');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (user) {
      fetchAds();
    }
  }, [user, search, filter, page]);

  const fetchAds = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        limit: '12',
        ...(filter !== 'all' && { type: filter })
      });

      const response = await fetch(`/api/ads?${params}`);
      const data = await response.json();

      if (response.ok && data.success) {
        setAds(data.data || []);
      } else {
        console.error('Failed to fetch ads:', data.error);
        setAds([]);
      }
    } catch (error) {
      console.error('Error fetching ads:', error);
      setAds([]);
    } finally {
      setLoading(false);
    }
  };

  const getDisplayName = (ad: Ad) => {
    const seller = ad.seller || ad.user_profiles;
    if (!seller) return `User ${ad.seller_id.slice(0, 8)}`;
    return seller.full_name || `User ${seller.id.slice(0, 8)}`;
  };

  const getSuccessRate = (ad: Ad) => {
    const seller = ad.seller || ad.user_profiles;
    if (!seller || seller.total_trades === 0) return 100;
    return Math.round((seller.successful_trades / seller.total_trades) * 100);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  if (authLoading || !user) {
    return <Loading />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container px-4 py-6 mx-auto sm:px-6 lg:px-8 sm:py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 sm:mb-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-start lg:items-center">
            <div className="flex-1 min-w-0">
              <h1 className="mb-2 text-2xl font-bold sm:text-3xl">USDT Marketplace</h1>
              <p className="text-sm text-muted-foreground sm:text-base">
                Discover and trade USDT with verified sellers and buyers
              </p>
            </div>
            <div className="flex-shrink-0">
              <Link href="/create-ad">
                <Button size="sm" className="w-full sm:w-auto">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Ad
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6 sm:mb-8"
        >
          <Card>
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="flex-1 min-w-0">
                  <div className="relative">
                    <Search className="absolute w-4 h-4 transform -translate-y-1/2 left-3 top-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search ads..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 sm:flex-nowrap">
                  <Button
                    variant={filter === 'all' ? 'default' : 'outline'}
                    onClick={() => setFilter('all')}
                    size="sm"
                    className="flex-1 sm:flex-none"
                  >
                    All
                  </Button>
                  <Button
                    variant={filter === 'buy' ? 'default' : 'outline'}
                    onClick={() => setFilter('buy')}
                    size="sm"
                    className="flex-1 text-green-600 border-green-600 sm:flex-none hover:bg-green-50"
                  >
                    <TrendingUp className="w-4 h-4 mr-1" />
                    <span className="hidden xs:inline">Buy</span>
                  </Button>
                  <Button
                    variant={filter === 'sell' ? 'default' : 'outline'}
                    onClick={() => setFilter('sell')}
                    size="sm"
                    className="flex-1 text-red-600 border-red-600 sm:flex-none hover:bg-red-50"
                  >
                    <TrendingDown className="w-4 h-4 mr-1" />
                    <span className="hidden xs:inline">Sell</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Ads Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4 sm:p-6">
                  <div className="space-y-4">
                    <div className="w-3/4 h-4 rounded bg-muted" />
                    <div className="w-1/2 h-3 rounded bg-muted" />
                    <div className="w-full h-3 rounded bg-muted" />
                    <div className="h-8 rounded bg-muted" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : ads.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardContent className="px-4 py-12 text-center sm:py-16">
                <div className="mb-4">
                  <DollarSign className="w-12 h-12 mx-auto sm:h-16 sm:w-16 text-muted-foreground/50" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">No ads found</h3>
                <p className="mb-6 text-sm text-muted-foreground sm:text-base">
                  {search || filter !== 'all'
                    ? 'Try adjusting your search or filters'
                    : 'Be the first to create a trading ad!'}
                </p>
                <Link href="/create-ad">
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Create First Ad
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-6"
          >
            {ads.map((ad, index) => (
              <motion.div
                key={ad.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card className="h-full transition-all duration-200 cursor-pointer hover:shadow-lg">
                  <CardHeader className="p-4 pb-3 sm:p-6 sm:pb-3">
                    <div className="flex items-center justify-between gap-2">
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
                        <span className="truncate">{formatDate(ad.created_at)}</span>
                      </div>
                    </div>
                    <CardTitle className="text-base sm:text-lg line-clamp-1">{ad.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 space-y-3 sm:space-y-4 sm:p-6">
                    {ad.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {ad.description}
                      </p>
                    )}
                    
                    <div className="space-y-2 sm:space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs sm:text-sm text-muted-foreground">Price (USD)</span>
                        <span className="text-base font-bold sm:text-lg text-primary">
                          ${(ad.price_usd || ad.price).toFixed(4)}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-xs sm:text-sm text-muted-foreground">Amount</span>
                        <span className="text-sm font-medium">
                          {(ad.usdt_amount || ad.amount).toLocaleString()} USDT
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-xs sm:text-sm text-muted-foreground">Limits</span>
                        <span className="text-xs sm:text-sm">
                          ${(ad.min_order || 50).toLocaleString()} - ${(ad.max_order || (ad.usdt_amount || ad.amount) * (ad.price_usd || ad.price)).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs sm:text-sm text-muted-foreground">Payment Methods</span>
                      <div className="flex flex-wrap gap-1">
                        {(ad.payment_methods || ['Bank Transfer']).slice(0, 2).map((method) => (
                          <Badge key={method} variant="outline" className="text-xs">
                            {method}
                          </Badge>
                        ))}
                        {(ad.payment_methods || ['Bank Transfer']).length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{(ad.payment_methods || ['Bank Transfer']).length - 2} more
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center flex-1 min-w-0 space-x-2">
                          <div className="flex items-center justify-center flex-shrink-0 w-5 h-5 rounded-full sm:w-6 sm:h-6 bg-gradient-to-br from-primary/20 to-primary/10">
                            {(ad.seller || ad.user_profiles)?.avatar_url ? (
                              <img 
                                src={(ad.seller || ad.user_profiles)?.avatar_url} 
                                alt="Avatar" 
                                className="object-cover w-full h-full rounded-full"
                              />
                            ) : (
                              <User className="w-2 h-2 sm:h-3 sm:w-3" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-1">
                              <span className="text-xs font-medium truncate sm:text-sm">
                                {getDisplayName(ad)}
                              </span>
                              {(ad.seller || ad.user_profiles)?.verified && (
                                <Badge variant="secondary" className="text-xs">✓</Badge>
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {(ad.seller || ad.user_profiles)?.total_trades || 0} trades • {getSuccessRate(ad)}% success
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center flex-shrink-0 space-x-1">
                          <Star className="w-3 h-3 text-yellow-500 fill-current" />
                          <span className="text-xs text-muted-foreground">
                            {(ad.seller || ad.user_profiles)?.rating?.toFixed(1) || '5.0'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-3 sm:mt-4">
                      <Link href={`/ads/${ad.id}`} className="flex-1">
                        <Button className="w-full text-xs sm:text-sm" size="sm">
                          View Details
                        </Button>
                      </Link>
                      <Link href={`/seller/${(ad.seller || ad.user_profiles)?.id || ad.seller_id}/reviews`}>
                        <Button variant="outline" size="sm" className="text-xs sm:text-sm">
                          Seller
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
