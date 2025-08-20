import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DollarSign, Plus } from 'lucide-react';

interface EmptyStateProps {
  search: string;
  filter: 'all' | 'buy' | 'sell';
}

export default function EmptyState({ search, filter }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.2 }}
    >
      <Card>
        <CardContent className="px-4 py-12 text-center sm:py-16">
          <div className="mb-4">
            <DollarSign className="w-12 h-12 mx-auto sm:h-16 sm:w-16 text-muted-foreground/50" />
          </div>
          <h3 className="mb-2 text-lg font-semibold">No ads found</h3>
          <p className="mb-6 text-sm text-muted-foreground sm:text-base">
            {search || filter !== 'all'
              ? 'Try adjusting your search or filters'
              : 'Be the first to create a trading ad!'}
          </p>
          <Link href="/create-ad">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create First Ad
            </Button>
          </Link>
        </CardContent>
      </Card>
    </motion.div>
  );
}
