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
  usdt_amount: number;
  price_usd: number;
  min_order: number;
  max_order: number;
  payment_methods: string[];
  created_at: string;
  user: {
    id: string;
    email: string;
    user_metadata?: {
      full_name?: string;
      name?: string;
    };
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
        page: page.toString(),
        limit: '12',
        ...(filter !== 'all' && { type: filter }),
        ...(search && { search })
      });

      const response = await fetch(`/api/ads?${params}`);
      const data = await response.json();

      if (response.ok) {
        setAds(data.ads);
      } else {
        console.error('Failed to fetch ads:', data.error);
      }
    } catch (error) {
      console.error('Error fetching ads:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDisplayName = (adUser: Ad['user']) => {
    if (adUser.user_metadata?.full_name) {
      return adUser.user_metadata.full_name;
    }
    if (adUser.user_metadata?.name) {
      return adUser.user_metadata.name;
    }
    return adUser.email.split('@')[0];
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
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 sm:mb-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-start lg:items-center">
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold mb-2">USDT Marketplace</h1>
              <p className="text-muted-foreground text-sm sm:text-base">
                Discover and trade USDT with verified sellers and buyers
              </p>
            </div>
            <div className="flex-shrink-0">
              <Link href="/create-ad">
                <Button size="sm" className="w-full sm:w-auto">
                  <Plus className="h-4 w-4 mr-2" />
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
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search ads..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap sm:flex-nowrap">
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
                    className="flex-1 sm:flex-none text-green-600 border-green-600 hover:bg-green-50"
                  >
                    <TrendingUp className="h-4 w-4 mr-1" />
                    <span className="hidden xs:inline">Buy</span>
                  </Button>
                  <Button
                    variant={filter === 'sell' ? 'default' : 'outline'}
                    onClick={() => setFilter('sell')}
                    size="sm"
                    className="flex-1 sm:flex-none text-red-600 border-red-600 hover:bg-red-50"
                  >
                    <TrendingDown className="h-4 w-4 mr-1" />
                    <span className="hidden xs:inline">Sell</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Ads Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4 sm:p-6">
                  <div className="space-y-4">
                    <div className="h-4 bg-muted rounded w-3/4" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                    <div className="h-3 bg-muted rounded w-full" />
                    <div className="h-8 bg-muted rounded" />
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
              <CardContent className="py-12 sm:py-16 text-center px-4">
                <div className="mb-4">
                  <DollarSign className="h-12 w-12 sm:h-16 sm:w-16 mx-auto text-muted-foreground/50" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No ads found</h3>
                <p className="text-muted-foreground mb-6 text-sm sm:text-base">
                  {search || filter !== 'all'
                    ? 'Try adjusting your search or filters'
                    : 'Be the first to create a trading ad!'}
                </p>
                <Link href="/create-ad">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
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
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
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
                <Card className="h-full hover:shadow-lg transition-all duration-200 cursor-pointer">
                  <CardHeader className="pb-3 p-4 sm:p-6 sm:pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant={ad.type === 'buy' ? 'default' : 'destructive'}
                        className={`${ad.type === 'buy' ? 'bg-green-500 hover:bg-green-600' : ''} text-xs`}
                      >
                        {ad.type === 'buy' ? (
                          <TrendingUp className="h-3 w-3 mr-1" />
                        ) : (
                          <TrendingDown className="h-3 w-3 mr-1" />
                        )}
                        {ad.type.toUpperCase()}
                      </Badge>
                      <div className="flex items-center text-xs text-muted-foreground">
                        <Clock className="h-3 w-3 mr-1" />
                        <span className="truncate">{formatDate(ad.created_at)}</span>
                      </div>
                    </div>
                    <CardTitle className="text-base sm:text-lg line-clamp-1">{ad.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 sm:space-y-4 p-4 sm:p-6 pt-0">
                    {ad.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {ad.description}
                      </p>
                    )}
                    
                    <div className="space-y-2 sm:space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs sm:text-sm text-muted-foreground">Price (USD)</span>
                        <span className="text-base sm:text-lg font-bold text-primary">
                          ${ad.price_usd.toFixed(4)}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-xs sm:text-sm text-muted-foreground">Amount</span>
                        <span className="text-sm font-medium">
                          {ad.usdt_amount.toLocaleString()} USDT
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-xs sm:text-sm text-muted-foreground">Limits</span>
                        <span className="text-xs sm:text-sm">
                          ${ad.min_order.toLocaleString()} - ${ad.max_order.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs sm:text-sm text-muted-foreground">Payment Methods</span>
                      <div className="flex flex-wrap gap-1">
                        {ad.payment_methods.slice(0, 2).map((method) => (
                          <Badge key={method} variant="outline" className="text-xs">
                            {method}
                          </Badge>
                        ))}
                        {ad.payment_methods.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{ad.payment_methods.length - 2} more
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 min-w-0 flex-1">
                          <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center flex-shrink-0">
                            <User className="h-2 w-2 sm:h-3 sm:w-3" />
                          </div>
                          <span className="text-xs sm:text-sm font-medium truncate">
                            {getDisplayName(ad.user)}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1 flex-shrink-0">
                          <Star className="h-3 w-3 text-yellow-500 fill-current" />
                          <span className="text-xs text-muted-foreground">5.0</span>
                        </div>
                      </div>
                    </div>

                    <Button className="w-full mt-3 sm:mt-4 text-xs sm:text-sm" size="sm">
                      {ad.type === 'buy' ? 'Sell to this buyer' : 'Buy from this seller'}
                    </Button>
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
