import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';

interface LoadingGridProps {
  count?: number;
}

export default function LoadingGrid({ count = 6 }: LoadingGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i} className="animate-pulse">
          <CardContent className="p-4 sm:p-6">
            <div className="space-y-4">
              <div className="w-3/4 h-4 rounded bg-muted" />
              <div className="w-1/2 h-3 rounded bg-muted" />
              <div className="w-full h-3 rounded bg-muted" />
              <div className="h-8 rounded bg-muted" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
