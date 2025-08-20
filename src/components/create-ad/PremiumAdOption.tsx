"use client";

import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Crown } from 'lucide-react';
import { UseFormRegister } from 'react-hook-form';

interface PremiumAdOptionProps {
  register: UseFormRegister<any>;
}

export default function PremiumAdOption({ register }: PremiumAdOptionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-yellow-500" />
            Premium Ad
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-start space-x-3">
            <input
              type="checkbox"
              id="is_premium"
              {...register('is_premium')}
              className="mt-1"
            />
            <div className="flex-1">
              <label htmlFor="is_premium" className="cursor-pointer">
                <div className="flex items-center gap-2">
                  <span className="font-medium">Make this a Premium Ad</span>
                  <Badge variant="outline" className="text-yellow-600 border-yellow-400">
                    <Crown className="w-3 h-3 mr-1" />
                    SPONSORED
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  Premium ads appear at the top of the marketplace and get more visibility. 
                  Perfect for urgent trades or when you want maximum exposure.
                </p>
                <div className="mt-2 text-sm text-green-600">
                  ✓ Top placement in marketplace
                  <br />
                  ✓ Premium badge on your ad
                  <br />
                  ✓ Higher visibility to buyers/sellers
                </div>
              </label>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
