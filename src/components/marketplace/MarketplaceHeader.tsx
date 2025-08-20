"use client";

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';

export default function MarketplaceHeader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6 sm:mb-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-start lg:items-center">
        <div className="flex-1 min-w-0">
          <h1 className="mb-2 text-2xl font-bold sm:text-3xl">USDT Marketplace</h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Discover and trade USDT with verified sellers and buyers
          </p>
        </div>
        <div className="flex-shrink-0">
          <Link href="/create-ad">
            <Button size="sm" className="w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Create Ad
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
