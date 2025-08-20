import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface FormData {
  title: string;
  description: string;
  amount: string;
  price_usdt: string;
  type: 'buy' | 'sell';
  is_premium: boolean;
}

interface PremiumAdOptionsProps {
  formData: FormData;
  setFormData: (data: FormData | ((prev: FormData) => FormData)) => void;
}

export default function PremiumAdOptions({ formData, setFormData }: PremiumAdOptionsProps) {
  return (
    <Card className={`transition-all ${formData.is_premium ? 'ring-2 ring-yellow-500 bg-yellow-50' : ''}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="text-yellow-600">⭐</span>
          Premium Ad Features
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            $10/month
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3">
          <div className="flex items-start gap-3">
            <span className="text-green-500 mt-1">✓</span>
            <div>
              <p className="font-medium">Priority Placement</p>
              <p className="text-sm text-muted-foreground">Your ad appears at the top of search results</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-green-500 mt-1">✓</span>
            <div>
              <p className="font-medium">Enhanced Visibility</p>
              <p className="text-sm text-muted-foreground">Special highlighting and premium badge</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-green-500 mt-1">✓</span>
            <div>
              <p className="font-medium">Priority Support</p>
              <p className="text-sm text-muted-foreground">Faster response times and dedicated help</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-green-500 mt-1">✓</span>
            <div>
              <p className="font-medium">Advanced Analytics</p>
              <p className="text-sm text-muted-foreground">Detailed views and engagement metrics</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-4 border-t">
          <Button
            type="button"
            variant={formData.is_premium ? "outline" : "default"}
            onClick={() => setFormData(prev => ({ ...prev, is_premium: false }))}
            className="flex-1"
          >
            Standard Ad (Free)
          </Button>
          <Button
            type="button"
            variant={formData.is_premium ? "default" : "outline"}
            onClick={() => setFormData(prev => ({ ...prev, is_premium: true }))}
            className="flex-1 bg-yellow-600 hover:bg-yellow-700"
          >
            Premium Ad ($10/month)
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
