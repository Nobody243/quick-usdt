import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';

interface Ad {
  id: string;
  title: string;
  description: string;
  usdt_amount: number;
  price_usd: number;
  min_order: number;
  max_order: number;
  payment_methods: string[];
  created_at: string;
}

interface AdDetailsCardProps {
  ad: Ad;
}

export default function AdDetailsCard({ ad }: AdDetailsCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-xl sm:text-2xl">{ad.title}</CardTitle>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            Posted on {formatDate(ad.created_at)}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {ad.description && (
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground">{ad.description}</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Trading Details</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">USDT Amount:</span>
                    <span className="font-medium">{ad.usdt_amount.toLocaleString()} USDT</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Price per USDT:</span>
                    <span className="font-bold text-primary">${ad.price_usd.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Value:</span>
                    <span className="font-bold">${(ad.usdt_amount * ad.price_usd).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Order Limits:</span>
                    <span>${ad.min_order.toLocaleString()} - ${ad.max_order.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Payment Methods</h3>
                <div className="flex flex-wrap gap-2">
                  {ad.payment_methods.map((method) => (
                    <Badge key={method} variant="outline">
                      {method}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
