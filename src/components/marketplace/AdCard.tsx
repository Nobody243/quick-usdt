"use client";

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { 
  TrendingUp, 
  TrendingDown,
  Clock,
  Star,
  User,
  Crown
} from 'lucide-react';

interface Ad {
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
  is_premium?: boolean;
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

interface AdCardProps {
  ad: Ad;
  index: number;
}

export default function AdCard({ ad, index }: AdCardProps) {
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 * index }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card className={`h-full transition-all duration-200 cursor-pointer hover:shadow-lg ${
        ad.is_premium 
          ? 'ring-2 ring-yellow-400/20 border-yellow-400/30 premium-card-bg-light premium-card-bg-dark dark:ring-gray-400/20 dark:border-gray-600/30' 
          : ''
      }`}>
        <CardHeader className="p-4 pb-3 sm:p-6 sm:pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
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
              {ad.is_premium && (
                <Badge variant="outline" className="text-xs premium-badge-custom">
                  <Crown className="w-3 h-3 mr-1" />
                  PREMIUM
                </Badge>
              )}
            </div>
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
                {ad.type === 'buy' ? 'Buyer' : 'Seller'}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
