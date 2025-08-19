"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Activity, Eye } from "lucide-react";

interface MarketData {
  pair: string;
  price: string;
  change: string;
  volume: string;
  isPositive: boolean;
  trend: number[];
}

const initialMarketData: MarketData[] = [
  {
    pair: "USDT/USD",
    price: "1.0001",
    change: "+0.01%",
    volume: "2.4B",
    isPositive: true,
    trend: [1.0000, 1.0001, 1.0000, 1.0001, 1.0002, 1.0001]
  },
  {
    pair: "USDT/EUR",
    price: "0.9234",
    change: "+0.05%",
    volume: "1.8B",
    isPositive: true,
    trend: [0.9230, 0.9232, 0.9234, 0.9235, 0.9234, 0.9234]
  },
  {
    pair: "USDT/GBP",
    price: "0.7892",
    change: "-0.02%",
    volume: "1.2B",
    isPositive: false,
    trend: [0.7894, 0.7893, 0.7892, 0.7891, 0.7892, 0.7892]
  },
  {
    pair: "USDT/JPY",
    price: "150.23",
    change: "+0.08%",
    volume: "3.1B",
    isPositive: true,
    trend: [150.15, 150.18, 150.20, 150.22, 150.23, 150.23]
  }
];

export function LiveMarketData() {
  const [marketData, setMarketData] = useState(initialMarketData);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    
    // Simulate live data updates
    const interval = setInterval(() => {
      setMarketData(prevData => 
        prevData.map(item => {
          const randomChange = (Math.random() - 0.5) * 0.001;
          const newPrice = parseFloat(item.price) + randomChange;
          const priceStr = item.pair.includes('JPY') 
            ? newPrice.toFixed(2) 
            : newPrice.toFixed(4);
          
          const changePercent = (randomChange / parseFloat(item.price)) * 100;
          const changeStr = changePercent >= 0 
            ? `+${changePercent.toFixed(2)}%` 
            : `${changePercent.toFixed(2)}%`;

          return {
            ...item,
            price: priceStr,
            change: changeStr,
            isPositive: changePercent >= 0,
            trend: [...item.trend.slice(1), newPrice]
          };
        })
      );
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const MiniChart = ({ trend, isPositive }: { trend: number[]; isPositive: boolean }) => {
    const min = Math.min(...trend);
    const max = Math.max(...trend);
    const range = max - min;
    
    const points = trend.map((value, index) => {
      const x = (index / (trend.length - 1)) * 60;
      const y = range === 0 ? 20 : (1 - (value - min) / range) * 40;
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg width="60" height="40" className="overflow-visible">
        <polyline
          points={points}
          fill="none"
          stroke={isPositive ? "#22c55e" : "#ef4444"}
          strokeWidth="2"
          className="animate-pulse-soft"
        />
      </svg>
    );
  };

  return (
    <section className="py-12 bg-gradient-to-b from-muted/20 to-background">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isVisible ? 1 : 0, y: isVisible ? 0 : 20 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <h2 className="text-2xl md:text-3xl font-bold mb-2 flex items-center justify-center gap-2">
            <Activity className="h-6 w-6 text-primary animate-pulse" />
            Live Market Data
          </h2>
          <p className="text-muted-foreground">Real-time USDT trading pairs</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {marketData.map((item, index) => (
            <motion.div
              key={item.pair}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ y: -2, transition: { duration: 0.2 } }}
            >
              <Card className="relative overflow-hidden border-border/50 hover:border-primary/50 transition-all duration-300">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium">{item.pair}</CardTitle>
                    <div className="flex items-center gap-1">
                      {item.isPositive ? (
                        <TrendingUp className="h-3 w-3 text-green-500" />
                      ) : (
                        <TrendingDown className="h-3 w-3 text-red-500" />
                      )}
                      <Eye className="h-3 w-3 text-muted-foreground" />
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <motion.div 
                        key={item.price}
                        initial={{ scale: 1.1, color: item.isPositive ? "#22c55e" : "#ef4444" }}
                        animate={{ scale: 1, color: "inherit" }}
                        transition={{ duration: 0.3 }}
                        className="font-mono font-bold text-lg"
                      >
                        {item.price}
                      </motion.div>
                      <motion.div
                        key={item.change}
                        initial={{ scale: 1.1, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className={`text-xs font-medium ${
                          item.isPositive ? 'text-green-500' : 'text-red-500'
                        }`}
                      >
                        {item.change}
                      </motion.div>
                    </div>
                    
                    <div className="text-right">
                      <MiniChart trend={item.trend} isPositive={item.isPositive} />
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-2 border-t border-border/50">
                    <span className="text-xs text-muted-foreground">24h Volume</span>
                    <Badge variant="secondary" className="text-xs font-mono">
                      ${item.volume}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
