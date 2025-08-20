import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

interface FormData {
  title: string;
  description: string;
  amount: string;
  price_usdt: string;
  type: 'buy' | 'sell';
  is_premium: boolean;
}

interface FormActionsProps {
  isLoading: boolean;
  formData: FormData;
  selectedMethods: string[];
  onSubmit: () => void;
}

export default function FormActions({ isLoading, formData, selectedMethods, onSubmit }: FormActionsProps) {
  const isValid = formData.title && 
                  formData.description && 
                  formData.amount && 
                  formData.price_usdt && 
                  selectedMethods.length > 0;

  return (
    <div className="pt-6 border-t">
      <div className="flex flex-col gap-4">
        {/* Form Summary */}
        <div className="p-4 space-y-2 rounded-lg bg-gray-50">
          <h3 className="text-sm font-medium text-gray-700">Ad Summary</h3>
          <div className="grid gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Type:</span>
              <span className="font-medium capitalize">{formData.type}ing USDT</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Amount:</span>
              <span className="font-medium">${formData.amount || '0'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Price per USDT:</span>
              <span className="font-medium">${formData.price_usdt || '0'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Payment Methods:</span>
              <span className="font-medium">{selectedMethods.length} selected</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Ad Type:</span>
              <span className="font-medium">
                {formData.is_premium ? 'Premium ($10/month)' : 'Standard (Free)'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button 
            type="button" 
            variant="outline" 
            className="flex-1"
            onClick={() => window.history.back()}
          >
            Cancel
          </Button>
          <motion.div 
            className="flex-1"
            whileHover={{ scale: isValid ? 1.02 : 1 }}
            whileTap={{ scale: isValid ? 0.98 : 1 }}
          >
            <Button 
              onClick={onSubmit}
              disabled={!isValid || isLoading}
              className="w-full"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin" />
                  Updating Ad...
                </div>
              ) : (
                'Update Ad'
              )}
            </Button>
          </motion.div>
        </div>

        {!isValid && (
          <p className="text-sm text-center text-red-600">
            Please fill in all required fields and select at least one payment method
          </p>
        )}
      </div>
    </div>
  );
}
