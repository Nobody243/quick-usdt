"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth/routeGuard';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import KYCForm from '@/components/kyc/KYCForm';
import { toast } from 'sonner';
import { 
  Shield, 
  Store, 
  TrendingUp, 
  Users,
  DollarSign,
  CheckCircle,
  ArrowRight,
  Star,
  MapPin
} from 'lucide-react';

interface UserProfile {
  id: string;
  role: 'buyer' | 'seller';
  kyc_verified: boolean;
  kyc_submitted_at: string | null;
}

export default function BecomeSellerPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchUserProfile();
    }
  }, [user]);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('/api/user/profile');
      const result = await response.json();
      
      if (result.success) {
        setProfile(result.data);
        
        // If already a verified seller, redirect to create ad page
        if (result.data.role === 'seller' && result.data.kyc_verified) {
          toast.success('You are already a verified seller!');
          router.push('/seller/ads/create');
          return;
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const getKYCStatus = () => {
    if (!profile) return 'not_submitted';
    if (profile.kyc_verified) return 'verified';
    if (profile.kyc_submitted_at) return 'pending';
    return 'not_submitted';
  };

  const handleKYCSubmitted = () => {
    fetchUserProfile();
    toast.success('KYC submitted! You will be notified once verified.');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 rounded-full border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl px-4 py-8 mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="flex items-center justify-center gap-2 mb-2 text-3xl font-bold">
            <Store className="w-8 h-8 text-primary" />
            Become a Verified Seller
          </h1>
          <p className="text-lg text-muted-foreground">
            Unlock seller features and start earning from P2P USDT trading
          </p>
          <div className="mt-4">
            {profile?.role === 'buyer' ? (
              <Badge variant="outline" className="text-sm">
                <Users className="w-3 h-3 mr-1" />
                Current: Buyer Account
              </Badge>
            ) : profile?.role === 'seller' && profile?.kyc_verified ? (
              <Badge className="text-sm text-green-800 bg-green-100 border-green-200">
                <Shield className="w-3 h-3 mr-1" />
                Verified Seller
              </Badge>
            ) : (
              <Badge className="text-sm text-yellow-800 bg-yellow-100 border-yellow-200">
                <Shield className="w-3 h-3 mr-1" />
                KYC Pending
              </Badge>
            )}
          </div>
        </div>

        {/* Benefits Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Why Become a Seller?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <div className="text-center">
                <div className="flex items-center justify-center w-16 h-16 mx-auto mb-3 bg-green-100 rounded-full">
                  <DollarSign className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="mb-2 font-semibold">Earn Money</h3>
                <p className="text-sm text-muted-foreground">
                  Set your own prices and earn from every USDT sale
                </p>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center w-16 h-16 mx-auto mb-3 bg-blue-100 rounded-full">
                  <MapPin className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="mb-2 font-semibold">Local Trading</h3>
                <p className="text-sm text-muted-foreground">
                  Connect with buyers in your area for face-to-face meetings
                </p>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center w-16 h-16 mx-auto mb-3 bg-purple-100 rounded-full">
                  <Star className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="mb-2 font-semibold">Build Reputation</h3>
                <p className="text-sm text-muted-foreground">
                  Gain reviews and build trust with the community
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Process Steps */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Verification Process</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center w-8 h-8 text-sm font-semibold rounded-full bg-primary text-primary-foreground">
                  1
                </div>
                <div>
                  <h4 className="mb-1 font-semibold">Submit KYC</h4>
                  <p className="text-sm text-muted-foreground">
                    Complete the verification form with your personal information and documents
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center w-8 h-8 text-sm font-semibold rounded-full bg-primary text-primary-foreground">
                  2
                </div>
                <div>
                  <h4 className="mb-1 font-semibold">Review Process</h4>
                  <p className="text-sm text-muted-foreground">
                    Our team reviews your documents (usually takes 1-3 business days)
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center w-8 h-8 text-sm font-semibold rounded-full bg-primary text-primary-foreground">
                  3
                </div>
                <div>
                  <h4 className="mb-1 font-semibold">Start Selling</h4>
                  <p className="text-sm text-muted-foreground">
                    Once verified, create ads and start selling USDT to buyers
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* KYC Form or Status */}
        <div className="mb-8">
          {profile && (
            <KYCForm 
              userRole={profile.role}
              kycStatus={getKYCStatus()}
              onKYCSubmitted={handleKYCSubmitted}
            />
          )}
        </div>

        {/* Safety Notice */}
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="py-6 text-center">
            <Shield className="w-12 h-12 mx-auto mb-3 text-blue-600" />
            <h3 className="mb-2 font-semibold text-blue-900">Safe & Secure Trading</h3>
            <p className="text-sm text-blue-800">
              KYC verification ensures a safe trading environment for all users. Your personal information 
              is encrypted and securely stored according to privacy regulations.
            </p>
          </CardContent>
        </Card>

        {/* Back to Browse */}
        <div className="mt-8 text-center">
          <Button 
            variant="outline" 
            onClick={() => router.push('/marketplace')}
            className="mr-4"
          >
            Browse Marketplace
          </Button>
          <Button 
            variant="outline" 
            onClick={() => router.push('/dashboard')}
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
