"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Clock, User, Star } from "lucide-react";

interface TradeCardProps {
  id: string;
  title: string;
  amount: string;
  price: string;
  change: string;
  isPositive: boolean;
  timeLeft: string;
  trader: string;
  rating: number;
  volume: string;
  type: 'buy' | 'sell';
  index: number;
}

export function TradingCard({
  id,
  title,
  amount,
  price,
  change,
  isPositive,
  timeLeft,
  trader,
  rating,
  volume,
  type,
  index
}: TradeCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className="group"
    >
      <Card className="h-full border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-lg group-hover:text-primary transition-colors">
                {title}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant={type === 'buy' ? 'default' : 'destructive'} className="text-xs">
                  {type.toUpperCase()}
                </Badge>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {timeLeft}
                </span>
              </div>
            </div>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3 + index * 0.1, type: "spring" }}
              className={`p-2 rounded-full ${
                isPositive ? 'bg-green-500/10' : 'bg-red-500/10'
              }`}
            >
              {isPositive ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
            </motion.div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Amount and Price */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Amount</span>
              <span className="font-mono font-semibold">{amount}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Price</span>
              <div className="text-right">
                <div className="font-mono font-semibold">{price}</div>
                <motion.div
                  key={change}
                  initial={{ scale: 1.1, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={`text-xs ${
                    isPositive ? 'text-green-500' : 'text-red-500'
                  }`}
                >
                  {change}
                </motion.div>
              </div>
            </div>
          </div>

          {/* Trader Info */}
          <div className="flex items-center justify-between py-2 border-t border-border/50">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center">
                <User className="h-3 w-3 text-primary" />
              </div>
              <span className="text-sm font-medium">{trader}</span>
            </div>
            <div className="flex items-center gap-1">
              <Star className="h-3 w-3 text-yellow-500 fill-current" />
              <span className="text-xs font-medium">{rating}</span>
            </div>
          </div>

          {/* Volume */}
          <div className="text-center py-2 bg-muted/50 rounded-lg">
            <div className="text-xs text-muted-foreground">24h Volume</div>
            <div className="font-mono font-semibold text-sm">{volume}</div>
          </div>

          {/* Action Button */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button 
              className="w-full" 
              variant={type === 'buy' ? 'default' : 'destructive'}
            >
              {type === 'buy' ? 'Buy USDT' : 'Sell USDT'}
            </Button>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
