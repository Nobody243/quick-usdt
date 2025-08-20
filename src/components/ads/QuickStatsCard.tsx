import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface QuickStatsCardProps {
  adPrice: number;
  marketPrice: number;
  type: 'buy' | 'sell';
}

export default function QuickStatsCard({ adPrice, marketPrice, type }: QuickStatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.4 }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Stats</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Market Price:</span>
            <span className="font-medium">${marketPrice.toFixed(4)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Your Price:</span>
            <span className={`font-medium ${
              adPrice > marketPrice ? 'text-red-500' : 'text-green-500'
            }`}>
              ${adPrice.toFixed(4)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Difference:</span>
            <span className={`font-medium ${
              adPrice > marketPrice ? 'text-red-500' : 'text-green-500'
            }`}>
              {((adPrice - marketPrice) * 100).toFixed(2)}%
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
