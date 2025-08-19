"use client";

import { useRequireAuth } from '@/lib/auth/routeGuard';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { UserProfileCard } from '@/components/dashboard/UserProfileCard';
import { DashboardActions } from '@/components/dashboard/DashboardActions';
import Loading from '@/components/ui/loading';

export default function DashboardPage() {
  const { user, loading } = useRequireAuth();

  if (loading || !user) {
    return <Loading />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <DashboardHeader user={user} />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          <div className="lg:col-span-1 order-2 lg:order-1">
            <UserProfileCard user={user} />
          </div>
          <div className="lg:col-span-2 order-1 lg:order-2">
            <DashboardActions />
          </div>
        </div>
      </div>
    </div>
  );
}
