"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useRequireAuth } from '@/lib/auth/routeGuard';
import AdDetailHeader from '@/components/ads/AdDetailHeader';
import AdDetailsCard from '@/components/ads/AdDetailsCard';
import ReviewsSection from '@/components/ads/ReviewsSection';
import SellerInfoCard from '@/components/ads/SellerInfoCard';
import QuickStatsCard from '@/components/ads/QuickStatsCard';
import { toast } from 'sonner';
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
  is_premium?: boolean;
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

  const handleContact = () => {
    if (!user) {
      toast.error('Please sign in to contact the seller');
      router.push('/auth/sign-in');
      return;
    }
    
    // Simulate opening chat or contact modal
    toast.success('Contact feature coming soon!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 border-2 rounded-full border-primary border-t-transparent animate-spin" />
          <span>Loading ad details...</span>
        </div>
      </div>
    );
  }

  if (!ad) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <h2 className="mb-2 text-2xl font-bold text-gray-900">Ad not found</h2>
          <p className="mb-4 text-gray-600">The advertisement you're looking for doesn't exist.</p>
          <button 
            onClick={() => router.push('/marketplace')}
            className="px-4 py-2 text-white rounded-md bg-primary hover:bg-primary/90"
          >
            Back to Marketplace
          </button>
        </div>
      </div>
    );
  }

  // Mock market price for comparison
  const marketPrice = 0.998;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container px-4 py-6 mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <AdDetailHeader ad={ad} />
          
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Main Content */}
            <div className="space-y-6 lg:col-span-2">
              <AdDetailsCard ad={ad} />
              <ReviewsSection 
                reviews={reviews} 
                reviewsLoading={reviewsLoading} 
                sellerId={ad.seller.id}
              />
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <QuickStatsCard 
                adPrice={ad.price_usd} 
                marketPrice={marketPrice} 
                type={ad.type} 
              />
              <SellerInfoCard 
                seller={ad.seller} 
                onContact={handleContact}
                canEdit={user?.id === ad.seller.id}
                adId={ad.id}
              />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
