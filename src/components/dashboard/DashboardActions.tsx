"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Store, 
  Plus, 
  BarChart3, 
  ArrowRight,
  TrendingUp,
  Users,
  DollarSign,
  Shield,
  Settings
} from 'lucide-react';

interface UserProfile {
  role: 'buyer' | 'seller';
  kyc_verified: boolean;
}

const buyerActions = [
  {
    title: 'Marketplace',
    description: 'Browse and discover active USDT trading opportunities',
    href: '/marketplace',
    icon: Store,
    color: 'bg-blue-500',
    gradient: 'from-blue-500/10 to-blue-600/10'
  },
  {
    title: 'Become Seller',
    description: 'Get verified and start selling USDT to earn money',
    href: '/become-seller',
    icon: TrendingUp,
    color: 'bg-purple-500',
    gradient: 'from-purple-500/10 to-purple-600/10'
  },
  {
    title: 'My Reviews',
    description: 'View and manage all of your trading reviews',
    href: '/reviews',
    icon: BarChart3,
    color: 'bg-green-500',
    gradient: 'from-green-500/10 to-green-600/10'
  }
];

const sellerActions = [
  {
    title: 'Marketplace',
    description: 'Browse and discover active USDT trading opportunities',
    href: '/marketplace',
    icon: Store,
    color: 'bg-blue-500',
    gradient: 'from-blue-500/10 to-blue-600/10'
  },
  {
    title: 'Create Ad',
    description: 'Post a new USDT sell advertisement',
    href: '/seller/ads/create',
    icon: Plus,
    color: 'bg-green-500',
    gradient: 'from-green-500/10 to-green-600/10'
  },
  {
    title: 'My Ads',
    description: 'Manage your USDT sell advertisements',
    href: '/seller/ads',
    icon: Settings,
    color: 'bg-purple-500',
    gradient: 'from-purple-500/10 to-purple-600/10'
  }
];

const statsCards = [
  {
    title: 'Total Volume',
    value: '$0.00',
    change: '+0%',
    icon: DollarSign,
    color: 'text-green-500'
  },
  {
    title: 'Active Trades',
    value: '0',
    change: '+0%',
    icon: TrendingUp,
    color: 'text-blue-500'
  },
  {
    title: 'Completed',
    value: '0',
    change: '+0%',
    icon: Users,
    color: 'text-purple-500'
  }
];

export function DashboardActions() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [sellerStats, setSellerStats] = useState({
    activeAds: 0,
    totalUSDT: 0,
    completedTrades: 0
  });

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('/api/user/profile');
      const result = await response.json();
      
      if (result.success) {
        setProfile(result.data);
        if (result.data.role === 'seller' && result.data.kyc_verified) {
          fetchSellerStats();
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const fetchSellerStats = async () => {
    try {
      const response = await fetch('/api/seller/ads');
      const result = await response.json();
      
      if (result.success) {
        const ads = result.data || [];
        const activeAds = ads.filter((ad: any) => ad.status === 'active');
        const totalUSDT = activeAds.reduce((sum: number, ad: any) => sum + (ad.usdt_amount || 0), 0);
        
        setSellerStats({
          activeAds: activeAds.length,
          totalUSDT,
          completedTrades: 0 // We'll implement this later
        });
      }
    } catch (error) {
      console.error('Error fetching seller stats:', error);
    }
  };

  const isSeller = profile?.role === 'seller' && profile?.kyc_verified;
  const actions = isSeller ? sellerActions : buyerActions;

  // Update stats for sellers
  const updatedStatsCards = isSeller ? [
    {
      title: 'Active Ads',
      value: sellerStats.activeAds.toString(),
      change: '+0%',
      icon: Store,
      color: 'text-blue-500'
    },
    {
      title: 'Total USDT',
      value: sellerStats.totalUSDT.toLocaleString(),
      change: '+0%',
      icon: DollarSign,
      color: 'text-green-500'
    },
    {
      title: 'Completed',
      value: sellerStats.completedTrades.toString(),
      change: '+0%',
      icon: Users,
      color: 'text-purple-500'
    }
  ] : statsCards;

  return (
    <div className="space-y-8">
      {/* Role Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="flex items-center gap-3 mb-4">
          <Badge 
            variant={isSeller ? "default" : "secondary"}
            className={isSeller ? "bg-green-100 text-green-800" : ""}
          >
            {isSeller ? "Verified Seller" : "Buyer"}
          </Badge>
          {isSeller && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Shield className="w-4 h-4 text-green-600" />
              KYC Verified
            </div>
          )}
        </div>
      </motion.div>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="mb-4 text-xl font-semibold">
          {isSeller ? 'Seller Overview' : 'Trading Overview'}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {updatedStatsCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.title}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className={`text-xs ${stat.color}`}>{stat.change} from last month</p>
                    </div>
                    <div className={`p-3 rounded-full ${stat.color.replace('text-', 'bg-')}/10`}>
                      <stat.icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h2 className="mb-4 text-xl font-semibold">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {actions.map((action, index) => (
            <motion.div
              key={action.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Link href={action.href}>
                <Card className="h-full transition-all duration-200 cursor-pointer hover:shadow-lg group">
                  <CardContent className={`p-6 bg-gradient-to-br ${action.gradient} relative overflow-hidden`}>
                    <div className="relative z-10">
                      <div className={`inline-flex p-3 rounded-full ${action.color} mb-4`}>
                        <action.icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="mb-2 text-lg font-semibold">{action.title}</h3>
                      <p className="mb-4 text-sm text-muted-foreground">
                        {action.description}
                      </p>
                      <div className="flex items-center text-sm font-medium transition-transform group-hover:translate-x-1">
                        <span>Get Started</span>
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </div>
                    </div>
                    <div className="absolute w-24 h-24 rounded-full -bottom-4 -right-4 bg-white/5" />
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="py-8 text-center text-muted-foreground">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No recent trading activity</p>
              <p className="text-sm">Your trades and transactions will appear here</p>
              <Link href="/marketplace" className="inline-block mt-4">
                <Button variant="outline" size="sm">
                  Browse Marketplace
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
