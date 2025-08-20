"use client";

import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Shield, TrendingUp, Zap, CheckCircle2 } from 'lucide-react';

export default function AuthMarketingContent() {
  const features = [
    {
      icon: Shield,
      title: 'Bank-Level Security',
      description: 'Multi-signature wallets and cold storage protection'
    },
    {
      icon: TrendingUp,
      title: 'Advanced Trading',
      description: 'Professional charts, indicators, and order types'
    },
    {
      icon: CheckCircle2,
      title: 'Instant Settlement',
      description: 'Fast trade execution and immediate fund settlement'
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8 }}
      className="hidden lg:block space-y-8"
    >
      <div className="space-y-6">
        <Badge variant="outline" className="px-4 py-2 text-sm font-medium">
          <Zap className="h-4 w-4 mr-2" />
          Trusted by 10M+ Traders
        </Badge>
        <h1 className="text-5xl font-bold leading-tight">
          Professional{' '}
          <span className="bg-gradient-to-r from-primary via-primary/90 to-primary/70 bg-clip-text text-transparent">
            USDT Trading
          </span>{' '}
          Platform
        </h1>
        <p className="text-xl text-muted-foreground leading-relaxed">
          Access advanced trading tools, real-time market data, and institutional-grade security. 
          Join the world's leading USDT marketplace.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {features.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + index * 0.1 }}
            className="flex items-start space-x-4 p-4 rounded-xl bg-card/30 backdrop-blur border border-border/50"
          >
            <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <feature.icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-1">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
