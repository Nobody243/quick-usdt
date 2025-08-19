"use client";

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Store, 
  Plus, 
  BarChart3, 
  ArrowRight,
  TrendingUp,
  Users,
  DollarSign
} from 'lucide-react';

const quickActions = [
  {
    title: 'Marketplace',
    description: 'Browse and discover active USDT trading opportunities',
    href: '/marketplace',
    icon: Store,
    color: 'bg-blue-500',
    gradient: 'from-blue-500/10 to-blue-600/10'
  },
  {
    title: 'Create Ad',
    description: 'Post a new USDT buy or sell advertisement',
    href: '/create-ad',
    icon: Plus,
    color: 'bg-green-500',
    gradient: 'from-green-500/10 to-green-600/10'
  },
  {
    title: 'Analytics',
    description: 'View your trading performance and statistics',
    href: '/analytics',
    icon: BarChart3,
    color: 'bg-purple-500',
    gradient: 'from-purple-500/10 to-purple-600/10'
  }
];

const statsCards = [
  {
    title: 'Total Volume',
    value: '$0.00',
    change: '+0%',
    icon: DollarSign,
    color: 'text-green-500'
  },
  {
    title: 'Active Trades',
    value: '0',
    change: '+0%',
    icon: TrendingUp,
    color: 'text-blue-500'
  },
  {
    title: 'Completed',
    value: '0',
    change: '+0%',
    icon: Users,
    color: 'text-purple-500'
  }
];

export function DashboardActions() {
  return (
    <div className="space-y-8">
      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-xl font-semibold mb-4">Trading Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {statsCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.title}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className={`text-xs ${stat.color}`}>{stat.change} from last month</p>
                    </div>
                    <div className={`p-3 rounded-full ${stat.color.replace('text-', 'bg-')}/10`}>
                      <stat.icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quickActions.map((action, index) => (
            <motion.div
              key={action.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Link href={action.href}>
                <Card className="h-full hover:shadow-lg transition-all duration-200 cursor-pointer group">
                  <CardContent className={`p-6 bg-gradient-to-br ${action.gradient} relative overflow-hidden`}>
                    <div className="relative z-10">
                      <div className={`inline-flex p-3 rounded-full ${action.color} mb-4`}>
                        <action.icon className="h-6 w-6 text-white" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">{action.title}</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        {action.description}
                      </p>
                      <div className="flex items-center text-sm font-medium group-hover:translate-x-1 transition-transform">
                        <span>Get Started</span>
                        <ArrowRight className="h-4 w-4 ml-1" />
                      </div>
                    </div>
                    <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-full bg-white/5" />
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No recent trading activity</p>
              <p className="text-sm">Your trades and transactions will appear here</p>
              <Link href="/marketplace" className="inline-block mt-4">
                <Button variant="outline" size="sm">
                  Browse Marketplace
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
