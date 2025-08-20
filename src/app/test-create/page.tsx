"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function TestCreateAd() {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get('title'),
      description: formData.get('description'),
      type: 'sell',
      usdt_amount: parseFloat(formData.get('usdt_amount') as string) || 1000,
      price_usd: parseFloat(formData.get('price_usd') as string) || 0.995,
      min_order: parseFloat(formData.get('min_order') as string) || 50,
      max_order: parseFloat(formData.get('max_order') as string) || 5000,
      payment_methods: ['Bank Transfer']
    };

    console.log('Submitting data:', data);

    try {
      const response = await fetch('/api/ads-test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      console.log('Response status:', response.status);
      const result = await response.json();
      console.log('Response data:', result);
      
      if (response.ok) {
        toast.success('Test ad created successfully!');
      } else {
        toast.error(`Error: ${result.error}`);
        console.error('API Error:', result);
      }
    } catch (error) {
      console.error('Request error:', error);
      toast.error('Network error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-md">
      <Card>
        <CardHeader>
          <CardTitle>Test Ad Creation (No Auth Required)</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="title">Ad Title</Label>
              <Input
                id="title"
                name="title"
                placeholder="Test USDT Sale"
                required
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                name="description"
                placeholder="Optional description"
              />
            </div>
            <div>
              <Label htmlFor="usdt_amount">USDT Amount</Label>
              <Input
                id="usdt_amount"
                name="usdt_amount"
                type="number"
                step="0.01"
                placeholder="1000"
                required
              />
            </div>
            <div>
              <Label htmlFor="price_usd">Price USD</Label>
              <Input
                id="price_usd"
                name="price_usd"
                type="number"
                step="0.0001"
                placeholder="0.995"
                required
              />
            </div>
            <div>
              <Label htmlFor="min_order">Min Order</Label>
              <Input
                id="min_order"
                name="min_order"
                type="number"
                placeholder="50"
                required
              />
            </div>
            <div>
              <Label htmlFor="max_order">Max Order</Label>
              <Input
                id="max_order"
                name="max_order"
                type="number"
                placeholder="5000"
                required
              />
            </div>
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? 'Creating...' : 'Create Test Ad'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
