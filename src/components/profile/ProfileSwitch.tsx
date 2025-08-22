"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { 
  User, 
  Store, 
  ArrowRightLeft, 
  Shield, 
  Star,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { motion } from 'framer-motion';

interface ProfileSwitchProps {
  currentProfile: any;
  onProfileChange?: () => void;
  compact?: boolean;
}

export default function ProfileSwitch({ currentProfile, onProfileChange, compact = false }: ProfileSwitchProps) {
  const [activeView, setActiveView] = useState<'buyer' | 'seller'>('buyer');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    buyer: {
      totalPurchases: 0,
      totalSpent: 0,
      activeOrders: 0,
      favoritesSellers: 0
    },
    seller: {
      totalSales: 0,
      totalEarned: 0,
      activeAds: 0,
      rating: 0,
      totalReviews: 0
    }
  });

  useEffect(() => {
    // Set initial view based on current role
    if (currentProfile?.role === 'seller' && currentProfile?.kyc_status === 'verified') {
      setActiveView('seller');
    }
    fetchUserStats();
  }, [currentProfile]);

  const fetchUserStats = async () => {
    try {
      const response = await fetch('/api/user/stats');
      const result = await response.json();
      
      if (result.success) {
        setStats(result.data);
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  const canAccessSellerView = () => {
    return currentProfile?.role === 'seller' && currentProfile?.kyc_status === 'verified';
  };

  const getKYCStatusInfo = () => {
    switch (currentProfile?.kyc_status) {
      case 'verified':
        return {
          status: 'Verified Seller',
          color: 'text-green-600',
          bgColor: 'bg-green-50 border-green-200',
          icon: CheckCircle,
          description: 'You can access both buyer and seller features'
        };
      case 'pending':
        return {
          status: 'KYC Pending',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50 border-yellow-200',
          icon: Clock,
          description: 'Your KYC is under review. You\'ll be notified once approved.'
        };
      case 'rejected':
        return {
          status: 'KYC Rejected',
          color: 'text-red-600',
          bgColor: 'bg-red-50 border-red-200',
          icon: AlertCircle,
          description: 'Please contact support or resubmit your KYC documents.'
        };
      default:
        return {
          status: 'Buyer Account',
          color: 'text-blue-600',
          bgColor: 'bg-blue-50 border-blue-200',
          icon: User,
          description: 'Complete KYC verification to unlock seller features'
        };
    }
  };

  const switchView = (view: 'buyer' | 'seller') => {
    if (view === 'seller' && !canAccessSellerView()) {
      toast.error('Complete KYC verification to access seller features');
      return;
    }
    setActiveView(view);
    onProfileChange?.();
  };

  const statusInfo = getKYCStatusInfo();
  const StatusIcon = statusInfo.icon;

  if (compact) {
    return (
      <div className="flex w-full gap-2">
        <Button
          variant={activeView === 'buyer' ? 'default' : 'outline'}
          onClick={() => switchView('buyer')}
          className="flex-1"
          size="sm"
        >
          <User className="w-4 h-4 mr-2" />
          Buyer
        </Button>
        <Button
          variant={activeView === 'seller' ? 'default' : 'outline'}
          onClick={() => switchView('seller')}
          disabled={!canAccessSellerView()}
          className="flex-1"
          size="sm"
        >
          <Store className="w-4 h-4 mr-2" />
          Seller
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Status Card */}
      <Card className={`border-2 ${statusInfo.bgColor}`}>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <StatusIcon className={`w-5 h-5 ${statusInfo.color}`} />
            <span className={statusInfo.color}>Profile Status: {statusInfo.status}</span>
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {statusInfo.description}
          </p>
        </CardHeader>
      </Card>

      {/* Profile View Switcher */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5" />
            Switch Profile View
          </CardTitle>
          <p className="text-muted-foreground">
            Toggle between buyer and seller dashboard views
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-6">
            <Button
              variant={activeView === 'buyer' ? 'default' : 'outline'}
              onClick={() => switchView('buyer')}
              className="flex-1"
            >
              <User className="w-4 h-4 mr-2" />
              Buyer View
            </Button>
            <Button
              variant={activeView === 'seller' ? 'default' : 'outline'}
              onClick={() => switchView('seller')}
              disabled={!canAccessSellerView()}
              className="flex-1"
            >
              <Store className="w-4 h-4 mr-2" />
              Seller View
              {!canAccessSellerView() && (
                <Shield className="w-4 h-4 ml-2 text-muted-foreground" />
              )}
            </Button>
          </div>

          <Separator className="my-6" />

          {/* Current View Stats */}
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {activeView === 'buyer' ? (
              <div className="space-y-4">
                <h4 className="flex items-center gap-2 font-semibold">
                  <User className="w-4 h-4" />
                  Buyer Dashboard Overview
                </h4>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  <div className="p-3 text-center rounded-lg bg-blue-50">
                    <div className="text-2xl font-bold text-blue-600">
                      {stats.buyer.totalPurchases}
                    </div>
                    <div className="text-xs text-muted-foreground">Total Purchases</div>
                  </div>
                  <div className="p-3 text-center rounded-lg bg-green-50">
                    <div className="text-2xl font-bold text-green-600">
                      ${stats.buyer.totalSpent.toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground">Total Spent</div>
                  </div>
                  <div className="p-3 text-center rounded-lg bg-orange-50">
                    <div className="text-2xl font-bold text-orange-600">
                      {stats.buyer.activeOrders}
                    </div>
                    <div className="text-xs text-muted-foreground">Active Orders</div>
                  </div>
                  <div className="p-3 text-center rounded-lg bg-purple-50">
                    <div className="text-2xl font-bold text-purple-600">
                      {stats.buyer.favoritesSellers}
                    </div>
                    <div className="text-xs text-muted-foreground">Favorite Sellers</div>
                  </div>
                </div>
                
                <div className="p-4 mt-4 rounded-lg bg-gray-50">
                  <h5 className="mb-2 font-medium">Buyer Features Available:</h5>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Browse and search USDT sellers</li>
                    <li>• Create buy orders and manage transactions</li>
                    <li>• Rate and review sellers</li>
                    <li>• Track purchase history and favorites</li>
                    <li>• Access customer support</li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <h4 className="flex items-center gap-2 font-semibold">
                  <Store className="w-4 h-4" />
                  Seller Dashboard Overview
                </h4>
                {canAccessSellerView() ? (
                  <>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                      <div className="p-3 text-center rounded-lg bg-blue-50">
                        <div className="text-2xl font-bold text-blue-600">
                          {stats.seller.totalSales}
                        </div>
                        <div className="text-xs text-muted-foreground">Total Sales</div>
                      </div>
                      <div className="p-3 text-center rounded-lg bg-green-50">
                        <div className="text-2xl font-bold text-green-600">
                          ${stats.seller.totalEarned.toLocaleString()}
                        </div>
                        <div className="text-xs text-muted-foreground">Total Earned</div>
                      </div>
                      <div className="p-3 text-center rounded-lg bg-orange-50">
                        <div className="text-2xl font-bold text-orange-600">
                          {stats.seller.activeAds}
                        </div>
                        <div className="text-xs text-muted-foreground">Active Ads</div>
                      </div>
                      <div className="p-3 text-center rounded-lg bg-yellow-50">
                        <div className="flex items-center justify-center gap-1 text-yellow-600">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="text-2xl font-bold">{stats.seller.rating.toFixed(1)}</span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {stats.seller.totalReviews} reviews
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-4 mt-4 rounded-lg bg-gray-50">
                      <h5 className="mb-2 font-medium">Seller Features Available:</h5>
                      <ul className="space-y-1 text-sm text-muted-foreground">
                        <li>• Create and manage USDT sell advertisements</li>
                        <li>• Set custom rates and trading preferences</li>
                        <li>• Manage orders and communicate with buyers</li>
                        <li>• Access seller analytics and performance metrics</li>
                        <li>• Receive payments and withdraw earnings</li>
                      </ul>
                    </div>
                  </>
                ) : (
                  <div className="py-8 text-center">
                    <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full">
                      <Shield className="w-8 h-8 text-gray-400" />
                    </div>
                    <h5 className="mb-2 font-medium">Seller Features Locked</h5>
                    <p className="mb-4 text-sm text-muted-foreground">
                      Complete KYC verification to unlock seller features and start posting USDT ads.
                    </p>
                    <Button 
                      onClick={() => window.location.href = '/become-seller'}
                      className="mt-2"
                    >
                      Complete KYC Verification
                    </Button>
                  </div>
                )}
              </div>
            )}
          </motion.div>

          {/* Quick Actions Based on Active View */}
          <Separator className="my-6" />
          
          <div className="space-y-3">
            <h5 className="font-medium">Quick Actions</h5>
            {activeView === 'buyer' ? (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Browse Sellers
                </Button>
                <Button size="sm" variant="outline">
                  <Star className="w-4 h-4 mr-2" />
                  My Favorites
                </Button>
                <Button size="sm" variant="outline">
                  <Clock className="w-4 h-4 mr-2" />
                  Order History
                </Button>
              </div>
            ) : canAccessSellerView() ? (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline">
                  <Store className="w-4 h-4 mr-2" />
                  Create Ad
                </Button>
                <Button size="sm" variant="outline">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Analytics
                </Button>
                <Button size="sm" variant="outline">
                  <Star className="w-4 h-4 mr-2" />
                  My Reviews
                </Button>
              </div>
            ) : (
              <Button 
                size="sm" 
                onClick={() => window.location.href = '/become-seller'}
              >
                <Shield className="w-4 h-4 mr-2" />
                Start KYC Process
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
