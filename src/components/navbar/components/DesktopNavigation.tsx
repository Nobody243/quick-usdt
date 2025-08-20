"use client";

import { motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  Shield, 
  Users, 
  MessageCircle, 
  Home,
  BarChart3,
  Plus,
  TrendingUp
} from 'lucide-react';

interface DesktopNavigationProps {
  user: any;
}

export default function DesktopNavigation({ user }: DesktopNavigationProps) {
  const pathname = usePathname();

  const publicNavItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/about', label: 'About Us', icon: Users },
    { href: '/contact', label: 'Contact Us', icon: MessageCircle }
  ];

  const authenticatedNavItems = [
    { href: '/marketplace', label: 'Marketplace', icon: TrendingUp },
    { href: '/create-ad', label: 'Create Ad', icon: Plus }
  ];

  return (
    <div className="items-center hidden space-x-8 md:flex">
      {!user ? (
        // Show direct links when not signed in
        <>
          {publicNavItems.map((item, index) => {
            const IconComponent = item.icon
            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
              >
                <Link
                  href={item.href}
                  className={cn(
                    'link-animated flex items-center space-x-2 text-sm font-medium transition-all duration-200 hover:scale-105',
                    pathname === item.href
                      ? 'text-primary'
                      : 'text-muted-foreground hover:text-primary'
                  )}
                >
                  <IconComponent className="w-4 h-4 transition-transform group-hover:scale-110" />
                  <span>{item.label}</span>
                </Link>
              </motion.div>
            )
          })}
        </>
      ) : (
        // Show marketplace items when signed in
        <>
          {/* Direct Marketplace Links */}
          {authenticatedNavItems.map((item, index) => {
            const IconComponent = item.icon
            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
              >
                <Link
                  href={item.href}
                  className={cn(
                    'link-animated flex items-center space-x-2 text-sm font-medium transition-all duration-200 hover:scale-105',
                    pathname === item.href
                      ? 'text-primary'
                      : 'text-muted-foreground hover:text-primary'
                  )}
                >
                  <IconComponent className="w-4 h-4 transition-transform group-hover:scale-110" />
                  <span>{item.label}</span>
                </Link>
              </motion.div>
            )
          })}

          {/* Dashboard Link */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <Link
              href="/dashboard"
              className={cn(
                'link-animated flex items-center space-x-2 text-sm font-medium transition-all duration-200 hover:scale-105',
                pathname === '/dashboard'
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-primary'
              )}
            >
              <BarChart3 className="w-4 h-4 transition-transform group-hover:scale-110" />
              <span>Dashboard</span>
            </Link>
          </motion.div>
        </>
      )}
    </div>
  );
}
