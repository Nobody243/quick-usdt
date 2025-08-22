"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SellerGuard } from '@/lib/auth/sellerGuard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { 
  Plus, 
  DollarSign, 
  MapPin, 
  FileText,
  ArrowLeft,
  Shield
} from 'lucide-react';

interface AdFormData {
  title: string;
  description: string;
  price: string;
  amount: string;
  paymentMethod: string;
  location: string;
  minOrder: string;
  maxOrder: string;
}

function CreateAdForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<AdFormData>({
    title: '',
    description: '',
    price: '',
    amount: '',
    paymentMethod: '',
    location: '',
    minOrder: '',
    maxOrder: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.price || !formData.amount) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (parseFloat(formData.price) <= 0 || parseFloat(formData.amount) <= 0) {
      toast.error('Price and amount must be greater than 0');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/ads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          type: 'sell', // This is a sell ad
          usdt_amount: parseFloat(formData.amount),
          price_usd: parseFloat(formData.price),
          min_order: formData.minOrder ? parseFloat(formData.minOrder) : 50,
          max_order: formData.maxOrder ? parseFloat(formData.maxOrder) : parseFloat(formData.amount),
          payment_methods: formData.paymentMethod ? [formData.paymentMethod] : ['Cash'],
          is_premium: false,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success('Ad created successfully!');
        router.push('/seller/ads');
      } else {
        toast.error(result.error || 'Failed to create ad');
      }
    } catch (error) {
      console.error('Error creating ad:', error);
      toast.error('Failed to create ad');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Header */}
        <div className="mb-8">
          <Button 
            variant="outline" 
            onClick={() => router.push('/dashboard')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Plus className="w-8 h-8 text-primary" />
            Create USDT Sell Ad
          </h1>
          <p className="text-muted-foreground">
            Post your USDT for sale and connect with buyers in your area
          </p>
        </div>

        {/* Verified Seller Badge */}
        <Card className="mb-6 bg-green-50 border-green-200">
          <CardContent className="flex items-center gap-3 py-4">
            <Shield className="w-8 h-8 text-green-600" />
            <div>
              <h3 className="font-semibold text-green-900">Verified Seller Account</h3>
              <p className="text-sm text-green-700">You can now create and manage USDT sell ads</p>
            </div>
          </CardContent>
        </Card>

        {/* Create Ad Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Ad Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Info */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Ad Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g., Sell USDT - Best Rates in Downtown"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your offer, payment terms, meeting preferences..."
                    rows={4}
                  />
                </div>
              </div>

              {/* Pricing */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Price per USDT (USD) *</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="1.05"
                      className="pl-10"
                      required
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Set your selling price per USDT
                  </p>
                </div>

                <div>
                  <Label htmlFor="amount">Available Amount (USDT) *</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                    placeholder="1000"
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Total USDT you want to sell
                  </p>
                </div>
              </div>

              {/* Order Limits */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="minOrder">Minimum Order (USDT)</Label>
                  <Input
                    id="minOrder"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.minOrder}
                    onChange={(e) => setFormData(prev => ({ ...prev, minOrder: e.target.value }))}
                    placeholder="50"
                  />
                </div>

                <div>
                  <Label htmlFor="maxOrder">Maximum Order (USDT)</Label>
                  <Input
                    id="maxOrder"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.maxOrder}
                    onChange={(e) => setFormData(prev => ({ ...prev, maxOrder: e.target.value }))}
                    placeholder="500"
                  />
                </div>
              </div>

              {/* Payment & Location */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="paymentMethod">Preferred Payment Method</Label>
                  <Select 
                    value={formData.paymentMethod} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, paymentMethod: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      <SelectItem value="paypal">PayPal</SelectItem>
                      <SelectItem value="venmo">Venmo</SelectItem>
                      <SelectItem value="zelle">Zelle</SelectItem>
                      <SelectItem value="other">Other (specify in description)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="location">Meeting Location/Area</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                      placeholder="e.g., Downtown, Mall, Coffee shops in Brooklyn"
                      className="pl-10"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Specify your preferred meeting areas for face-to-face transactions
                  </p>
                </div>
              </div>

              {/* Safety Notice */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 mb-2">Safety Reminders</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Always meet in public, well-lit places</li>
                  <li>• Verify USDT transfer before releasing payment</li>
                  <li>• Trust your instincts - cancel if something feels wrong</li>
                  <li>• Keep records of all transactions</li>
                </ul>
              </div>

              {/* Submit Button */}
              <Button 
                type="submit" 
                className="w-full" 
                disabled={loading}
                size="lg"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-current rounded-full border-t-transparent animate-spin" />
                    Creating Ad...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Create Sell Ad
                  </div>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function CreateAdPage() {
  return (
    <SellerGuard>
      <CreateAdForm />
    </SellerGuard>
  );
}
