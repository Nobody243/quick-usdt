"use client";

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  DollarSign,
  Edit,
  Trash2,
  Clock,
  Crown,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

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
  is_premium?: boolean;
  status: string;
  created_at: string;
}

interface UserAdsListProps {
  userAds: UserAd[];
  loadingAds: boolean;
  onDeleteAd: (adId: string) => void;
}

export default function UserAdsList({ userAds, loadingAds, onDeleteAd }: UserAdsListProps) {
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

  return (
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
                  className="p-4 transition-shadow border rounded-lg hover:shadow-md"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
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
                          <Badge variant="outline" className="text-xs text-yellow-600 border-yellow-400">
                            <Crown className="w-3 h-3 mr-1" />
                            PREMIUM
                          </Badge>
                        )}
                      </div>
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
                        onClick={() => onDeleteAd(ad.id)}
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
  );
}
