"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRequireAuth } from '@/lib/auth/routeGuard';
import { Loading } from '@/components/ui/loading';
import AdsHeader from '@/components/ads/AdsHeader';
import AdsFilters from '@/components/ads/AdsFilters';
import LoadingGrid from '@/components/ads/LoadingGrid';
import EmptyState from '@/components/ads/EmptyState';
import AdCard from '@/components/ads/AdCard';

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

export default function AdsPage() {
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

  if (authLoading || !user) {
    return <Loading />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container px-4 py-6 mx-auto sm:px-6 lg:px-8 sm:py-8">
        <AdsHeader />
        
        <AdsFilters 
          search={search}
          filter={filter}
          onSearchChange={setSearch}
          onFilterChange={setFilter}
        />

        {loading ? (
          <LoadingGrid />
        ) : ads.length === 0 ? (
          <EmptyState search={search} filter={filter} />
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-6"
          >
            {ads.map((ad, index) => (
              <AdCard key={ad.id} ad={ad} index={index} />
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
