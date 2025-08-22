"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth/routeGuard';
import { toast } from 'sonner';

interface UserProfile {
  role: 'buyer' | 'seller';
  kyc_verified: boolean;
  kyc_submitted_at: string | null;
}

interface UseSellerGuardReturn {
  isVerifiedSeller: boolean;
  loading: boolean;
  profile: UserProfile | null;
}

export function useSellerGuard(): UseSellerGuardReturn {
  const { user } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      // useAuth already handles auth redirect
      return;
    }

    const checkSellerStatus = async () => {
      try {
        const response = await fetch('/api/user/profile');
        const result = await response.json();
        
        if (result.success) {
          setProfile(result.data);
          
          // If user is not a verified seller, redirect to become-seller page
          if (result.data.role !== 'seller' || !result.data.kyc_verified) {
            if (result.data.role === 'buyer') {
              toast.info('Complete KYC verification to access seller features');
              router.push('/become-seller');
            } else if (result.data.role === 'seller' && !result.data.kyc_verified) {
              toast.info('Your KYC verification is still pending');
              router.push('/become-seller');
            }
            return;
          }
        } else {
          toast.error('Unable to verify seller status');
          router.push('/dashboard');
        }
      } catch (error) {
        console.error('Error checking seller status:', error);
        toast.error('Unable to verify seller status');
        router.push('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    checkSellerStatus();
  }, [user, router]);

  const isVerifiedSeller = profile?.role === 'seller' && profile?.kyc_verified === true;

  return {
    isVerifiedSeller,
    loading,
    profile
  };
}

interface SellerGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function SellerGuard({ children, fallback }: SellerGuardProps) {
  const { isVerifiedSeller, loading } = useSellerGuard();

  if (loading) {
    return (
      fallback || (
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      )
    );
  }

  if (!isVerifiedSeller) {
    // This component will trigger redirect in useSellerGuard
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Redirecting...</h2>
          <p className="text-muted-foreground">Taking you to seller verification</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
