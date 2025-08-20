"use client";

import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Crown, Plus } from 'lucide-react';

interface AdSummaryProps {
  adType?: 'buy' | 'sell';
  usdtAmount?: number;
  priceUsd?: number;
  minOrder?: number;
  maxOrder?: number;
  isPremium?: boolean;
  selectedPaymentMethods: string[];
  isSubmitting: boolean;
  onSubmit: () => void;
}

export default function AdSummary({
  adType,
  usdtAmount,
  priceUsd,
  minOrder,
  maxOrder,
  isPremium,
  selectedPaymentMethods,
  isSubmitting,
  onSubmit
}: AdSummaryProps) {
  const totalValue = usdtAmount && priceUsd ? (usdtAmount * priceUsd).toFixed(2) : '0.00';

  return (
    <div className="order-first xl:col-span-1 xl:order-last">
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5 }}
        className="xl:sticky xl:top-8"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl">Ad Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Type</span>
                <div className="flex items-center gap-2">
                  <Badge variant={adType === 'buy' ? 'default' : 'destructive'} className="text-xs">
                    {adType?.toUpperCase() || 'SELECT'}
                  </Badge>
                  {isPremium && (
                    <Badge variant="outline" className="text-xs text-yellow-600 border-yellow-400">
                      <Crown className="w-3 h-3 mr-1" />
                      PREMIUM
                    </Badge>
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">USDT Amount</span>
                <span className="text-sm font-medium">
                  {usdtAmount ? `${usdtAmount.toLocaleString()} USDT` : '-'}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Price per USDT</span>
                <span className="text-sm font-medium">
                  {priceUsd ? `$${priceUsd.toFixed(4)}` : '-'}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Value</span>
                <span className="text-lg font-bold text-primary">
                  ${totalValue}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Order Limits</span>
                <span className="text-sm">
                  {minOrder && maxOrder ? `$${minOrder.toLocaleString()} - $${maxOrder.toLocaleString()}` : '-'}
                </span>
              </div>
              
              <div>
                <span className="text-sm text-muted-foreground">Payment Methods</span>
                <div className="mt-2 space-y-1">
                  {selectedPaymentMethods.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {selectedPaymentMethods.map((method) => (
                        <Badge key={method} variant="outline" className="text-xs">
                          {method}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">None selected</span>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50">
                <AlertCircle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-blue-700">
                  <p className="mb-1 font-medium">Safety Reminder</p>
                  <p>Always verify payment before releasing USDT. Use our escrow service for secure transactions.</p>
                </div>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={isSubmitting}
              size="sm"
              onClick={onSubmit}
            >
              {isSubmitting ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-4 h-4 mr-2 border-2 border-current rounded-full border-t-transparent"
                  />
                  Creating Ad...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Ad
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
