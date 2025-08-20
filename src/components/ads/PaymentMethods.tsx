import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

const paymentMethods = [
  { id: 'bank_transfer', name: 'Bank Transfer', icon: '🏦' },
  { id: 'paypal', name: 'PayPal', icon: '💳' },
  { id: 'venmo', name: 'Venmo', icon: '📱' },
  { id: 'zelle', name: 'Zelle', icon: '⚡' },
  { id: 'cashapp', name: 'Cash App', icon: '💰' },
  { id: 'applepay', name: 'Apple Pay', icon: '🍎' },
  { id: 'googlepay', name: 'Google Pay', icon: '🎯' },
  { id: 'crypto', name: 'Other Crypto', icon: '₿' }
];

interface PaymentMethodsProps {
  selectedMethods: string[];
  setSelectedMethods: (methods: string[]) => void;
}

export default function PaymentMethods({ selectedMethods, setSelectedMethods }: PaymentMethodsProps) {
  const handleMethodToggle = (methodId: string) => {
    setSelectedMethods(
      selectedMethods.includes(methodId)
        ? selectedMethods.filter(id => id !== methodId)
        : [...selectedMethods, methodId]
    );
  };

  return (
    <div className="space-y-4">
      <Label>Payment Methods (Select all that apply)</Label>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {paymentMethods.map((method) => (
          <Card
            key={method.id}
            className={`cursor-pointer transition-all hover:shadow-md ${
              selectedMethods.includes(method.id)
                ? 'ring-2 ring-primary bg-primary/5'
                : ''
            }`}
            onClick={() => handleMethodToggle(method.id)}
          >
            <CardContent className="p-4 text-center">
              <div className="text-2xl mb-2">{method.icon}</div>
              <div className="text-sm font-medium">{method.name}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      {selectedMethods.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Please select at least one payment method
        </p>
      )}
    </div>
  );
}
