"use client";

import { useRequireAuth } from '@/lib/auth/routeGuard';
import { UserProfileManager } from '@/components/profile/UserProfileManager';
import { Loading } from '@/components/ui/loading';
import { motion } from 'framer-motion';

export default function ProfilePage() {
  const { user, loading } = useRequireAuth();

  if (loading) {
    return <Loading />;
  }

  if (!user) {
    return null; // useRequireAuth will redirect to sign-in
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container px-4 py-6 mx-auto sm:px-6 lg:px-8 sm:py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 sm:mb-8"
        >
          <h1 className="mb-2 text-2xl font-bold sm:text-3xl">My Profile</h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Manage your trading profile and account settings
          </p>
        </motion.div>

        <UserProfileManager />
      </div>
    </div>
  );
}
