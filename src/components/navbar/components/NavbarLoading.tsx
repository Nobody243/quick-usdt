"use client";

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Container } from '@/components/ui/container';
import { TrendingUp } from 'lucide-react';

export default function NavbarLoading() {
  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
    >
      <Container>
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg shadow-lg bg-primary">
              <TrendingUp className="w-6 h-6 text-primary-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-primary">
                USDT Market
              </span>
              <span className="-mt-1 text-xs text-muted-foreground">
                Trusted Trading
              </span>
            </div>
          </Link>
          <div className="w-8 h-8 rounded-full animate-pulse bg-muted" />
        </div>
      </Container>
    </motion.header>
  );
}
