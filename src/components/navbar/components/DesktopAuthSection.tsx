"use client";

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { UserMenu } from '@/components/navbar/UserMenu';
import { LogIn } from 'lucide-react';

interface DesktopAuthSectionProps {
  user: any;
  onSignOut: () => void;
}

export default function DesktopAuthSection({ user, onSignOut }: DesktopAuthSectionProps) {
  return (
    <div className="flex items-center space-x-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.8 }}
      >
        <ThemeToggle />
      </motion.div>
      
      <div className="items-center hidden space-x-3 sm:flex">
        {user ? (
          <UserMenu user={user} onSignOut={onSignOut} />
        ) : (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.9, duration: 0.5 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button size="sm" asChild className="shadow-lg btn-primary hover:shadow-xl">
              <Link href="/auth/sign-in" className="flex items-center space-x-2">
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </Link>
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
