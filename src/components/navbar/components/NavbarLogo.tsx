"use client";

import { motion } from 'framer-motion';
import Link from 'next/link';
import { TrendingUp } from 'lucide-react';

export default function NavbarLogo() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <Link href="/" className="flex items-center space-x-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg shadow-lg bg-primary">
          <TrendingUp className="w-6 h-6 text-primary-foreground" />
        </div>
        <div className="flex flex-col">
          <span className="text-xl font-bold text-primary">
            USDT Market
          </span>
          <span className="-mt-1 text-xs text-muted-foreground">
            Professional Trading
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
