import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, TrendingUp, TrendingDown, Crown } from 'lucide-react';

interface Ad {
  id: string;
  title: string;
  type: 'buy' | 'sell';
  is_premium?: boolean;
}

interface AdDetailHeaderProps {
  ad: Ad;
}

export default function AdDetailHeader({ ad }: AdDetailHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6"
    >
      <div className="flex items-center gap-4 mb-4">
        <Link href="/marketplace">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Marketplace
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          <Badge
            variant={ad.type === 'buy' ? 'default' : 'destructive'}
            className={`${ad.type === 'buy' ? 'bg-green-500 hover:bg-green-600' : ''}`}
          >
            {ad.type === 'buy' ? (
              <TrendingUp className="h-3 w-3 mr-1" />
            ) : (
              <TrendingDown className="h-3 w-3 mr-1" />
            )}
            {ad.type.toUpperCase()} ORDER
          </Badge>
          {ad.is_premium && (
            <Badge variant="outline" className="text-yellow-600 border-yellow-400">
              <Crown className="h-3 w-3 mr-1" />
              PREMIUM
            </Badge>
          )}
        </div>
      </div>
    </motion.div>
  );
}
