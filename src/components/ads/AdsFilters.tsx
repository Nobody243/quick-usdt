import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Search, TrendingUp, TrendingDown } from 'lucide-react';

interface AdsFiltersProps {
  search: string;
  filter: 'all' | 'buy' | 'sell';
  onSearchChange: (value: string) => void;
  onFilterChange: (filter: 'all' | 'buy' | 'sell') => void;
}

export default function AdsFilters({ search, filter, onSearchChange, onFilterChange }: AdsFiltersProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="mb-6 sm:mb-8"
    >
      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex-1 min-w-0">
              <div className="relative">
                <Search className="absolute w-4 h-4 transform -translate-y-1/2 left-3 top-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search ads..."
                  value={search}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 sm:flex-nowrap">
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                onClick={() => onFilterChange('all')}
                size="sm"
                className="flex-1 sm:flex-none"
              >
                All
              </Button>
              <Button
                variant={filter === 'buy' ? 'default' : 'outline'}
                onClick={() => onFilterChange('buy')}
                size="sm"
                className="flex-1 text-green-600 border-green-600 sm:flex-none hover:bg-green-50"
              >
                <TrendingUp className="w-4 h-4 mr-1" />
                <span className="hidden xs:inline">Buy</span>
              </Button>
              <Button
                variant={filter === 'sell' ? 'default' : 'outline'}
                onClick={() => onFilterChange('sell')}
                size="sm"
                className="flex-1 text-red-600 border-red-600 sm:flex-none hover:bg-red-50"
              >
                <TrendingDown className="w-4 h-4 mr-1" />
                <span className="hidden xs:inline">Sell</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
