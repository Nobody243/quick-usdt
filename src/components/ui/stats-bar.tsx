"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Activity, DollarSign } from "lucide-react";
import { useEffect, useState } from "react";

interface StatItem {
  label: string;
  value: string;
  change: string;
  isPositive: boolean;
  icon: React.ReactNode;
}

export function StatsBar() {
  const [stats, setStats] = useState<StatItem[]>([
    {
      label: "USDT Price",
      value: "$1.00",
      change: "+0.01%",
      isPositive: true,
      icon: <DollarSign className="h-4 w-4" />
    },
    {
      label: "24h Volume",
      value: "$2.4B",
      change: "+12.5%",
      isPositive: true,
      icon: <Activity className="h-4 w-4" />
    },
    {
      label: "Active Traders",
      value: "45,231",
      change: "+8.2%",
      isPositive: true,
      icon: <TrendingUp className="h-4 w-4" />
    },
    {
      label: "Market Cap",
      value: "$85.2B",
      change: "-0.5%",
      isPositive: false,
      icon: <TrendingDown className="h-4 w-4" />
    }
  ]);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prevStats => 
        prevStats.map(stat => ({
          ...stat,
          change: stat.isPositive 
            ? `+${(Math.random() * 15).toFixed(1)}%`
            : `-${(Math.random() * 5).toFixed(1)}%`
        }))
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-card border-b">
      <div className="container mx-auto px-4">
        <div className="flex overflow-x-auto py-4 gap-8 scrollbar-hide">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex-shrink-0 flex items-center gap-3 min-w-[200px]"
            >
              <div className="p-2 rounded-lg bg-primary/10">
                {stat.icon}
              </div>
              <div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-foreground">
                    {stat.value}
                  </span>
                  <motion.span
                    key={stat.change}
                    initial={{ scale: 1.2, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`text-xs font-medium ${
                      stat.isPositive ? 'text-green-500' : 'text-red-500'
                    }`}
                  >
                    {stat.change}
                  </motion.span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
