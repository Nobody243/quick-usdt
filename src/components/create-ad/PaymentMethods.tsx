"use client";

import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CreditCard, X } from 'lucide-react';

const PAYMENT_METHODS = [
  'Bank Transfer',
  'PayPal',
  'Zelle',
  'Cash App',
  'Venmo',
  'Wire Transfer',
  'Western Union',
  'MoneyGram',
  'Wise',
  'Revolut',
  'Skrill',
  'Neteller',
  'Perfect Money',
  'Payoneer',
  'Gift Cards',
  'Cash in Person',
  'Cryptocurrency',
  'Other'
];

interface PaymentMethodsProps {
  selectedMethods: string[];
  onMethodAdd: (method: string) => void;
  onMethodRemove: (method: string) => void;
  error?: string;
}

export default function PaymentMethods({ 
  selectedMethods, 
  onMethodAdd, 
  onMethodRemove, 
  error 
}: PaymentMethodsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Payment Methods *
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Select onValueChange={onMethodAdd}>
              <SelectTrigger>
                <SelectValue placeholder="Select payment methods" />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.filter(method => !selectedMethods.includes(method)).map((method) => (
                  <SelectItem key={method} value={method}>
                    {method}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedMethods.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedMethods.map((method) => (
                <Badge key={method} variant="secondary" className="px-3 py-1">
                  {method}
                  <button
                    type="button"
                    onClick={() => onMethodRemove(method)}
                    className="ml-2 hover:text-red-500"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}

          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
