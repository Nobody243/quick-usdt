"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { SellerGuard } from '@/lib/auth/sellerGuard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  Plus, 
  DollarSign, 
  Calendar,
  MapPin,
  Edit,
  Trash2,
  Eye,
  MoreHorizontal
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
  status: 'active' | 'paused' | 'completed';
  is_premium: boolean;
  created_at: string;
}

function SellerAdsContent() {
  const router = useRouter();
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyAds();
  }, []);

  const fetchMyAds = async () => {
    try {
      const response = await fetch('/api/seller/ads');
      const result = await response.json();
      
      if (result.success) {
        setAds(result.data || []);
      } else {
        toast.error('Failed to fetch your ads');
      }
    } catch (error) {
      console.error('Error fetching ads:', error);
      toast.error('Failed to fetch your ads');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAd = async (adId: string) => {
    if (!confirm('Are you sure you want to delete this ad?')) return;

    try {
      const response = await fetch(`/api/seller/ads/${adId}`, {
        method: 'DELETE',
      });
      
      const result = await response.json();
      
      if (result.success) {
        toast.success('Ad deleted successfully');
        setAds(prev => prev.filter(ad => ad.id !== adId));
      } else {
        toast.error('Failed to delete ad');
      }
    } catch (error) {
      console.error('Error deleting ad:', error);
      toast.error('Failed to delete ad');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary rounded-full border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your ads...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">My USDT Ads</h1>
            <p className="text-muted-foreground">
              Manage your USDT sell advertisements
            </p>
          </div>
          
          <Button 
            onClick={() => router.push('/seller/ads/create')}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create New Ad
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="py-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Ads</p>
                  <p className="text-2xl font-bold">{ads.length}</p>
                </div>
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Eye className="w-4 h-4 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Ads</p>
                  <p className="text-2xl font-bold text-green-600">
                    {ads.filter(ad => ad.status === 'active').length}
                  </p>
                </div>
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-4 h-4 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total USDT</p>
                  <p className="text-2xl font-bold">
                    {ads
                      .filter(ad => ad.status === 'active')
                      .reduce((sum, ad) => sum + ad.usdt_amount, 0)
                      .toLocaleString()}
                  </p>
                </div>
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-4 h-4 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Ads List */}
        {ads.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <div className="max-w-md mx-auto">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Plus className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No ads yet</h3>
                <p className="text-muted-foreground mb-6">
                  Create your first USDT sell ad to start earning money from your cryptocurrency.
                </p>
                <Button onClick={() => router.push('/seller/ads/create')}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Ad
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {ads.map((ad) => (
              <Card key={ad.id} className="relative">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-2">{ad.title}</CardTitle>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={getStatusColor(ad.status)}>
                          {ad.status.charAt(0).toUpperCase() + ad.status.slice(1)}
                        </Badge>
                        {ad.is_premium && (
                          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                            Premium
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => router.push(`/seller/ads/${ad.id}/edit`)}>
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleDeleteAd(ad.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="space-y-4">
                    {/* Price & Amount */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Price per USDT</p>
                        <p className="text-lg font-semibold text-green-600">
                          ${ad.price_usd.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Available Amount</p>
                        <p className="text-lg font-semibold">
                          {ad.usdt_amount.toLocaleString()} USDT
                        </p>
                      </div>
                    </div>

                    {/* Order Limits */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Min Order</p>
                        <p className="font-medium">{ad.min_order} USDT</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Max Order</p>
                        <p className="font-medium">{ad.max_order} USDT</p>
                      </div>
                    </div>

                    {/* Payment Methods */}
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Payment Methods</p>
                      <div className="flex flex-wrap gap-1">
                        {ad.payment_methods.map((method, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {method}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Description */}
                    {ad.description && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Description</p>
                        <p className="text-sm line-clamp-2">{ad.description}</p>
                      </div>
                    )}

                    {/* Created Date */}
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 mr-1" />
                      Created {new Date(ad.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SellerAdsPage() {
  return (
    <SellerGuard>
      <SellerAdsContent />
    </SellerGuard>
  );
}
