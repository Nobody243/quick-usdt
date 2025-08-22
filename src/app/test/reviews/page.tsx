"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import ReviewFormComponent from '@/components/reviews/ReviewForm';
import ReviewsList from '@/components/reviews/ReviewsList';
import { toast } from 'sonner';
import { 
  TestTube, 
  User, 
  MessageSquare, 
  Star,
  Send,
  RefreshCw
} from 'lucide-react';

export default function ReviewsTestPage() {
  const [testUserId, setTestUserId] = useState('');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [activeSection, setActiveSection] = useState('api-test');
  const [testData, setTestData] = useState({
    reviewee_id: '',
    rating: 5,
    comment: 'Great trader! Very responsive and professional.',
  });

  useEffect(() => {
    // Get current user for testing
    fetchCurrentUser();
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const response = await fetch('/api/auth/user');
      if (response.ok) {
        const result = await response.json();
        setCurrentUser(result.user);
      }
    } catch (error) {
      console.error('Error fetching current user:', error);
    }
  };

  const submitTestReview = async () => {
    if (!testData.reviewee_id || !testData.comment) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reviewee_id: testData.reviewee_id,
          rating: testData.rating,
          comment: testData.comment,
          review_type: 'seller', // Test as reviewing a seller
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        toast.success('Test review submitted successfully!');
        setTestData({
          reviewee_id: '',
          rating: 5,
          comment: 'Great trader! Very responsive and professional.',
        });
      } else {
        toast.error(result.error || 'Failed to submit review');
      }
    } catch (error) {
      console.error('Error submitting test review:', error);
      toast.error('Failed to submit test review');
    }
  };

  const fetchReviews = async () => {
    if (!testUserId) {
      toast.error('Please enter a user ID');
      return;
    }

    try {
      const response = await fetch(`/api/reviews?reviewee_id=${testUserId}&limit=10`);
      const result = await response.json();

      if (response.ok && result.success) {
        toast.success(`Fetched ${result.data.reviews.length} reviews`);
        console.log('Reviews:', result.data);
      } else {
        toast.error(result.error || 'Failed to fetch reviews');
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
      toast.error('Failed to fetch reviews');
    }
  };

  const mockTradeData = {
    id: 'test-trade-id',
    amount: 1000,
    status: 'released',
    created_at: new Date().toISOString(),
    buyer_id: currentUser?.id || 'test-buyer',
    seller_id: testData.reviewee_id || 'test-seller',
    user_role: 'buyer' as const,
  };

  const mockRevieweeData = {
    id: testData.reviewee_id,
    full_name: 'Test User',
    avatar_url: undefined,
  };

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2 flex items-center justify-center gap-2">
          <TestTube className="w-8 h-8" />
          Reviews System Test Page
        </h1>
        <p className="text-muted-foreground">
          Test the reviews API endpoints and components
        </p>
        {currentUser && (
          <Badge variant="outline" className="mt-2">
            Logged in as: {currentUser.email}
          </Badge>
        )}
      </div>

      <div className="flex justify-center space-x-4 mb-8">
        <Button
          variant={activeSection === 'api-test' ? 'default' : 'outline'}
          onClick={() => setActiveSection('api-test')}
        >
          API Testing
        </Button>
        <Button
          variant={activeSection === 'form-component' ? 'default' : 'outline'}
          onClick={() => setActiveSection('form-component')}
        >
          Form Component
        </Button>
        <Button
          variant={activeSection === 'list-component' ? 'default' : 'outline'}
          onClick={() => setActiveSection('list-component')}
        >
          List Component
        </Button>
      </div>

      {activeSection === 'api-test' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="w-5 h-5" />
                Submit Test Review
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="reviewee_id">Reviewee User ID</Label>
                  <Input
                    id="reviewee_id"
                    value={testData.reviewee_id}
                    onChange={(e) => setTestData({ ...testData, reviewee_id: e.target.value })}
                    placeholder="Enter user ID to review"
                  />
                </div>
                <div>
                  <Label htmlFor="rating">Rating (1-5)</Label>
                  <Input
                    id="rating"
                    type="number"
                    min="1"
                    max="5"
                    value={testData.rating}
                    onChange={(e) => setTestData({ ...testData, rating: parseInt(e.target.value) })}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="comment">Comment</Label>
                <Input
                  id="comment"
                  value={testData.comment}
                  onChange={(e) => setTestData({ ...testData, comment: e.target.value })}
                  placeholder="Enter review comment"
                />
              </div>
              <Button onClick={submitTestReview} className="w-full">
                Submit Test Review
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Fetch Reviews
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="test_user_id">User ID to fetch reviews for</Label>
                <Input
                  id="test_user_id"
                  value={testUserId}
                  onChange={(e) => setTestUserId(e.target.value)}
                  placeholder="Enter user ID"
                />
              </div>
              <Button onClick={fetchReviews} className="w-full">
                <RefreshCw className="w-4 h-4 mr-2" />
                Fetch Reviews
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {activeSection === 'form-component' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Review Form Component Test</CardTitle>
            </CardHeader>
            <CardContent>
              {testData.reviewee_id ? (
                <ReviewFormComponent
                  trade={mockTradeData}
                  reviewee={mockRevieweeData}
                  onReviewSubmitted={() => {
                    toast.success('Review form submitted!');
                  }}
                />
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">
                    Enter a reviewee user ID in the API Testing tab to test the form component
                  </p>
                  <Button variant="outline" onClick={() => {
                    setTestData({ ...testData, reviewee_id: 'test-user-id' });
                  }}>
                    Use Test User ID
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeSection === 'list-component' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Reviews List Component Test</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="list_user_id">User ID to show reviews for</Label>
                  <Input
                    id="list_user_id"
                    value={testUserId}
                    onChange={(e) => setTestUserId(e.target.value)}
                    placeholder="Enter user ID"
                  />
                </div>
                {testUserId ? (
                  <ReviewsList
                    userId={testUserId}
                    title={`Reviews for User: ${testUserId}`}
                    showFilters={true}
                    limit={5}
                  />
                ) : (
                  <div className="text-center py-8">
                    <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">
                      Enter a user ID above to display their reviews
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5" />
            API Endpoints Available
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-semibold mb-2">Reviews API</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>POST /api/reviews - Create review</li>
                <li>GET /api/reviews - List reviews (with filters)</li>
                <li>GET /api/reviews/seller/[userId] - User reviews</li>
                <li>GET /api/reviews/[reviewId] - Single review</li>
                <li>PATCH /api/reviews/[reviewId] - Update review</li>
                <li>DELETE /api/reviews/[reviewId] - Delete review</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Trade-specific</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>GET /api/reviews/trade/[tradeId] - Trade reviews</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
