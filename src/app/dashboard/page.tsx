"use client";

import { useState, useEffect } from 'react';
import { useRequireAuth } from '@/lib/auth/routeGuard';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { UserProfileCard } from '@/components/dashboard/UserProfileCard';
import { DashboardActions } from '@/components/dashboard/DashboardActions';
import Loading from '@/components/ui/loading';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { 
  User, 
  Store, 
  Shield, 
  Settings,
  TrendingUp,
  Clock,
  Plus,
  Eye,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import ProfileSwitch from '@/components/profile/ProfileSwitch';
import KYCForm from '@/components/kyc/KYCForm';

export default function DashboardPage() {
  const { user, loading: authLoading } = useRequireAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'kyc' | 'settings'>('overview');

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/user/profile');
      const result = await response.json();
      
      if (result.success) {
        setProfile(result.data);
      } else {
        toast.error('Failed to load profile');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = () => {
    fetchProfile();
  };

  const handleKYCSubmitted = () => {
    fetchProfile();
    setActiveTab('overview');
    toast.success('KYC submitted successfully! You will be notified once verified.');
  };

  if (authLoading || loading || !user) {
    return <Loading />;
  }

  const isVerifiedSeller = profile?.role === 'seller' && profile?.kyc_status === 'verified';
  const canBecomeSeller = profile?.role === 'buyer' && profile?.kyc_status !== 'verified';
  const kycPending = profile?.kyc_status === 'pending';

  // KYC Status Alert
  const getKYCAlert = () => {
    if (profile?.kyc_status === 'pending') {
      return (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-yellow-600" />
              <div>
                <p className="font-medium text-yellow-900">KYC Verification Pending</p>
                <p className="text-sm text-yellow-700">
                  Your documents are being reviewed. You'll be notified once approved (1-3 business days).
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      );
    }

    if (profile?.kyc_status === 'rejected') {
      return (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <div className="flex-1">
                <p className="font-medium text-red-900">KYC Verification Rejected</p>
                <p className="text-sm text-red-700">
                  Please contact support or resubmit your verification documents.
                </p>
              </div>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => setActiveTab('kyc')}
                className="border-red-300 text-red-700 hover:bg-red-100"
              >
                Resubmit
              </Button>
            </div>
          </CardContent>
        </Card>
      );
    }

    if (canBecomeSeller) {
      return (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-blue-600" />
              <div className="flex-1">
                <p className="font-medium text-blue-900">Become a Verified Seller</p>
                <p className="text-sm text-blue-700">
                  Complete KYC verification to unlock seller features and start posting USDT ads.
                </p>
              </div>
              <Button 
                size="sm"
                onClick={() => setActiveTab('kyc')}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Start KYC
              </Button>
            </div>
          </CardContent>
        </Card>
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Enhanced Header with KYC Status */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back, {profile?.full_name || user.email}
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant={isVerifiedSeller ? 'default' : 'outline'} className="px-3 py-1">
              {isVerifiedSeller ? (
                <>
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Verified Seller
                </>
              ) : kycPending ? (
                <>
                  <Clock className="w-4 h-4 mr-1" />
                  KYC Pending
                </>
              ) : (
                <>
                  <User className="w-4 h-4 mr-1" />
                  Buyer Account
                </>
              )}
            </Badge>
          </div>
        </div>

        {/* KYC Status Alert */}
        {getKYCAlert() && (
          <div className="mb-6">
            {getKYCAlert()}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex gap-2 border-b mb-6">
          <Button
            variant={activeTab === 'overview' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('overview')}
            className="rounded-b-none"
          >
            <TrendingUp className="w-4 h-4 mr-2" />
            Overview
          </Button>
          
          {(canBecomeSeller || kycPending || profile?.kyc_status === 'rejected') && (
            <Button
              variant={activeTab === 'kyc' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('kyc')}
              className="rounded-b-none"
            >
              <Shield className="w-4 h-4 mr-2" />
              KYC Verification
              {kycPending && (
                <Badge variant="outline" className="ml-2 px-1 py-0 text-xs">
                  Pending
                </Badge>
              )}
            </Button>
          )}
          
          <Button
            variant={activeTab === 'settings' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('settings')}
            className="rounded-b-none"
          >
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && (
            <>
              {/* Original Dashboard Layout with Profile Switch */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 mb-8">
                <div className="lg:col-span-1 order-2 lg:order-1">
                  <UserProfileCard user={user} />
                </div>
                <div className="lg:col-span-2 order-1 lg:order-2">
                  <DashboardActions />
                </div>
              </div>

              {/* Profile Switch Component */}
              <div className="mb-8">
                <ProfileSwitch 
                  currentProfile={profile} 
                  onProfileChange={handleProfileChange}
                />
              </div>
            </>
          )}

          {activeTab === 'kyc' && (canBecomeSeller || kycPending || profile?.kyc_status === 'rejected') && (
            <div className="max-w-4xl">
              <KYCForm
                userRole={profile?.role || 'buyer'}
                kycStatus={profile?.kyc_status || 'not_submitted'}
                onKYCSubmitted={handleKYCSubmitted}
              />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
              <div className="lg:col-span-1">
                <UserProfileCard user={user} />
              </div>
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="w-5 h-5" />
                      Account Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Full Name</label>
                        <p className="text-muted-foreground">{profile?.full_name || 'Not set'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium">Email</label>
                        <p className="text-muted-foreground">{profile?.email || user.email}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium">Phone</label>
                        <p className="text-muted-foreground">{profile?.phone || 'Not set'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium">Account Type</label>
                        <p className="text-muted-foreground capitalize">{profile?.role || 'buyer'}</p>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="flex gap-2">
                      <Button variant="outline">
                        <Settings className="w-4 h-4 mr-2" />
                        Edit Profile
                      </Button>
                      <Button variant="outline">
                        <Shield className="w-4 h-4 mr-2" />
                        Security Settings
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </motion.div>

        {/* Quick Actions Bar */}
        {activeTab === 'overview' && (
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200 mt-8">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold">Ready to start trading?</h3>
                  <p className="text-sm text-muted-foreground">
                    {isVerifiedSeller 
                      ? 'Create your first USDT advertisement and start selling'
                      : 'Browse verified sellers and start buying USDT'}
                  </p>
                </div>
                
                <div className="flex gap-2">
                  {isVerifiedSeller ? (
                    <>
                      <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        Create Ad
                      </Button>
                      <Button variant="outline">
                        <TrendingUp className="w-4 h-4 mr-2" />
                        View Analytics
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button>
                        <Eye className="w-4 h-4 mr-2" />
                        Browse Sellers
                      </Button>
                      {canBecomeSeller && (
                        <Button variant="outline" onClick={() => setActiveTab('kyc')}>
                          <Shield className="w-4 h-4 mr-2" />
                          Complete KYC
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
