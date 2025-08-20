"use client";

import { useRedirectIfAuthenticated } from '@/lib/auth/routeGuard';
import AuthMarketingContent from '@/components/auth/AuthMarketingContent';
import SignInForm from '@/components/auth/SignInForm';

export default function SignInPage() {
  useRedirectIfAuthenticated();

  return (
    <div className="min-h-screen page-gradient flex items-center justify-center p-4">
      <div className="w-full max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <AuthMarketingContent />
          <SignInForm />
        </div>
      </div>
    </div>
  );
}
