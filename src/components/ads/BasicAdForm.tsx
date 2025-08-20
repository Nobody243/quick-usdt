import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface FormData {
  title: string;
  description: string;
  amount: string;
  price_usdt: string;
  type: 'buy' | 'sell';
  is_premium: boolean;
}

interface BasicAdFormProps {
  formData: FormData;
  setFormData: (data: FormData | ((prev: FormData) => FormData)) => void;
}

export default function BasicAdForm({ formData, setFormData }: BasicAdFormProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          placeholder="e.g., Fast USDT Trade - Bank Transfer"
          value={formData.title}
          onChange={(e) =>
            setFormData(prev => ({ ...prev, title: e.target.value }))
          }
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          className="min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          placeholder="Describe your trade requirements..."
          value={formData.description}
          onChange={(e) =>
            setFormData(prev => ({ ...prev, description: e.target.value }))
          }
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="type">Trade Type</Label>
          <select
            id="type"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            value={formData.type}
            onChange={(e) =>
              setFormData(prev => ({ ...prev, type: e.target.value as 'buy' | 'sell' }))
            }
          >
            <option value="buy">Buying USDT</option>
            <option value="sell">Selling USDT</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="amount">Amount (USD)</Label>
          <Input
            id="amount"
            type="number"
            placeholder="5000"
            min="1"
            step="0.01"
            value={formData.amount}
            onChange={(e) =>
              setFormData(prev => ({ ...prev, amount: e.target.value }))
            }
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="price_usdt">Price per USDT (USD)</Label>
        <Input
          id="price_usdt"
          type="number"
          placeholder="0.995"
          min="0.01"
          step="0.001"
          value={formData.price_usdt}
          onChange={(e) =>
            setFormData(prev => ({ ...prev, price_usdt: e.target.value }))
          }
          required
        />
      </div>
    </div>
  );
}
