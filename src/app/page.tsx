"use client";

import { useAuth } from "@/lib/auth/routeGuard";
import HeroSection from "@/components/home/HeroSection";
import StatsSection from "@/components/home/StatsSection";
import FeaturedTradesSection from "@/components/home/FeaturedTradesSection";
import FeaturesSection from "@/components/home/FeaturesSection";
import CTASection from "@/components/home/CTASection";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <HeroSection user={user} />
      <StatsSection />
      <FeaturesSection />
      <CTASection user={user} />
    </div>
  );
}
