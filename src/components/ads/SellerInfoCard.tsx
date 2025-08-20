import { motion } from 'framer-motion';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Star, Shield, Eye, DollarSign, Edit3 } from 'lucide-react';

interface Seller {
  id: string;
  full_name: string;
  avatar_url?: string;
  rating: number;
  total_trades: number;
  successful_trades: number;
  verified: boolean;
  trading_since: string;
}

interface SellerInfoCardProps {
  seller: Seller;
  onContact: () => void;
  canEdit: boolean;
  adId: string;
}

export default function SellerInfoCard({ seller, onContact, canEdit, adId }: SellerInfoCardProps) {
  const getSuccessRate = () => {
    if (!seller || seller.total_trades === 0) return 100;
    return Math.round((seller.successful_trades / seller.total_trades) * 100);
  };

  const getTradingExperience = () => {
    if (!seller) return '0 years';
    const years = new Date().getFullYear() - new Date(seller.trading_since).getFullYear();
    return years === 0 ? 'New trader' : `${years} year${years === 1 ? '' : 's'}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Seller Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12">
              <AvatarImage src={seller.avatar_url} />
              <AvatarFallback>
                {seller.full_name?.[0] || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold truncate">
                  {seller.full_name || 'Anonymous'}
                </h3>
                {seller.verified && (
                  <Badge variant="secondary" className="text-xs">
                    <Shield className="w-3 h-3 mr-1" />
                    Verified
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                <span className="text-sm font-medium">
                  {seller.rating.toFixed(1)}
                </span>
                <span className="text-sm text-muted-foreground">
                  ({seller.total_trades} trades)
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Success Rate:</span>
              <span className="font-medium text-green-600">
                {getSuccessRate()}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Trades:</span>
              <span>{seller.total_trades}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Experience:</span>
              <span>{getTradingExperience()}</span>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            {canEdit ? (
              <Link href={`/ads/${adId}/edit`}>
                <Button className="w-full" size="lg">
                  <Edit3 className="w-4 h-4 mr-2" />
                  Edit Ad
                </Button>
              </Link>
            ) : (
              <Button onClick={onContact} className="w-full" size="lg">
                <DollarSign className="w-4 h-4 mr-2" />
                Contact Seller
              </Button>
            )}
            
            <Link href={`/seller/${seller.id}/reviews`}>
              <Button variant="outline" className="w-full">
                <Eye className="w-4 h-4 mr-2" />
                View All Reviews
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
