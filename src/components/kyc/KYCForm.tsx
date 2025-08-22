"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { 
  Shield, 
  User, 
  CheckCircle,
  Clock,
  AlertCircle,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  Globe
} from 'lucide-react';

interface KYCFormProps {
  userRole: 'buyer' | 'seller';
  kycStatus: 'not_submitted' | 'pending' | 'verified' | 'rejected';
  onKYCSubmitted?: () => void;
}

const countries = [
  'Afghanistan', 'Albania', 'Algeria', 'Argentina', 'Australia', 'Austria', 'Bangladesh',
  'Belgium', 'Brazil', 'Canada', 'China', 'Colombia', 'Denmark', 'Egypt', 'France',
  'Germany', 'Ghana', 'India', 'Indonesia', 'Iran', 'Iraq', 'Italy', 'Japan',
  'Jordan', 'Kenya', 'Malaysia', 'Mexico', 'Netherlands', 'Nigeria', 'Pakistan',
  'Philippines', 'Poland', 'Russia', 'Saudi Arabia', 'South Africa', 'Spain',
  'Sweden', 'Switzerland', 'Thailand', 'Turkey', 'Ukraine', 'United Kingdom',
  'United States', 'Vietnam'
];

export default function KYCForm({ userRole, kycStatus, onKYCSubmitted }: KYCFormProps) {
  const [loading, setLoading] = useState(false);
  const [currentProfile, setCurrentProfile] = useState<any>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    cnicNumber: '',
    phoneNumber: '',
    address: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',
    dateOfBirth: '',
    occupation: '',
    workingHours: '',
    preferredMeetingLocations: '',
    additionalInfo: '',
  });

  useEffect(() => {
    fetchCurrentProfile();
  }, []);

  const fetchCurrentProfile = async () => {
    try {
      const response = await fetch('/api/user/profile');
      const result = await response.json();
      
      if (result.success && result.data) {
        setCurrentProfile(result.data);
        // Pre-fill form with existing data
        if (result.data.kyc_documents) {
          setFormData(prev => ({
            ...prev,
            ...result.data.kyc_documents,
            fullName: result.data.full_name || '',
            email: result.data.email || '',
            phoneNumber: result.data.phone || '',
          }));
        } else {
          setFormData(prev => ({
            ...prev,
            fullName: result.data.full_name || '',
            email: result.data.email || '',
            phoneNumber: result.data.phone || '',
          }));
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    const requiredFields = [
      'fullName', 'email', 'cnicNumber', 'phoneNumber', 
      'address', 'city', 'country'
    ];
    
    const missingFields = requiredFields.filter(field => !formData[field as keyof typeof formData]);
    
    if (missingFields.length > 0) {
      toast.error(`Please fill in all required fields: ${missingFields.join(', ')}`);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/kyc/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        toast.success('KYC information submitted successfully! You will be notified once verified.');
        onKYCSubmitted?.();
      } else {
        toast.error(result.error || 'Failed to submit KYC information');
      }
    } catch (error) {
      console.error('KYC submission error:', error);
      toast.error('Failed to submit KYC information');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = () => {
    switch (kycStatus) {
      case 'verified':
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            Verified Seller
          </Badge>
        );
      case 'pending':
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
            <Clock className="w-3 h-3 mr-1" />
            KYC Pending Review
          </Badge>
        );
      case 'rejected':
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            <AlertCircle className="w-3 h-3 mr-1" />
            KYC Rejected
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            <User className="w-3 h-3 mr-1" />
            Buyer Account
          </Badge>
        );
    }
  };

  if (userRole === 'seller' && kycStatus === 'verified') {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-green-600" />
            Seller Account Active
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <CheckCircle className="w-16 h-16 mx-auto text-green-600 mb-4" />
            <h3 className="text-lg font-semibold mb-2">You're a Verified Seller!</h3>
            <p className="text-muted-foreground mb-4">
              You can now create USDT ads and sell to buyers on the marketplace.
            </p>
            {getStatusBadge()}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (kycStatus === 'pending') {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-yellow-600" />
            KYC Verification Pending
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Clock className="w-16 h-16 mx-auto text-yellow-600 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Documents Under Review</h3>
            <p className="text-muted-foreground mb-4">
              Your KYC information is being reviewed. You'll be notified once the verification is complete.
              This usually takes 1-3 business days.
            </p>
            {getStatusBadge()}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Complete KYC Verification
        </CardTitle>
        <div className="flex items-center justify-between">
          <p className="text-muted-foreground">
            Complete your profile information to become a verified seller and start posting USDT ads.
          </p>
          {getStatusBadge()}
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h4 className="font-semibold flex items-center gap-2 text-lg">
              <User className="w-4 h-4" />
              Personal Information
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  placeholder="Enter your full legal name"
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email Address *</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="your.email@example.com"
                    className="pl-10"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="cnicNumber">CNIC/ID Number *</Label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="cnicNumber"
                    value={formData.cnicNumber}
                    onChange={(e) => handleInputChange('cnicNumber', e.target.value)}
                    placeholder="12345-6789012-3"
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="phoneNumber">Phone Number *</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="phoneNumber"
                    type="tel"
                    value={formData.phoneNumber}
                    onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                    placeholder="+92 300 1234567"
                    className="pl-10"
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="dateOfBirth">Date of Birth</Label>
              <Input
                id="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
              />
            </div>
          </div>

          {/* Address Information */}
          <div className="space-y-4">
            <h4 className="font-semibold flex items-center gap-2 text-lg">
              <MapPin className="w-4 h-4" />
              Address Information
            </h4>
            
            <div>
              <Label htmlFor="address">Street Address *</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                placeholder="Enter your complete address"
                rows={2}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  placeholder="Karachi"
                  required
                />
              </div>
              <div>
                <Label htmlFor="state">State/Province</Label>
                <Input
                  id="state"
                  value={formData.state}
                  onChange={(e) => handleInputChange('state', e.target.value)}
                  placeholder="Sindh"
                />
              </div>
              <div>
                <Label htmlFor="postalCode">Postal Code</Label>
                <Input
                  id="postalCode"
                  value={formData.postalCode}
                  onChange={(e) => handleInputChange('postalCode', e.target.value)}
                  placeholder="74000"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="country">Country *</Label>
              <Select value={formData.country} onValueChange={(value) => handleInputChange('country', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your country" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country} value={country}>
                      {country}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Professional Information */}
          <div className="space-y-4">
            <h4 className="font-semibold flex items-center gap-2 text-lg">
              <Globe className="w-4 h-4" />
              Trading Information
            </h4>
            
            <div>
              <Label htmlFor="occupation">Occupation/Profession</Label>
              <Input
                id="occupation"
                value={formData.occupation}
                onChange={(e) => handleInputChange('occupation', e.target.value)}
                placeholder="Your profession or occupation"
              />
            </div>

            <div>
              <Label htmlFor="workingHours">Preferred Trading Hours</Label>
              <Input
                id="workingHours"
                value={formData.workingHours}
                onChange={(e) => handleInputChange('workingHours', e.target.value)}
                placeholder="e.g., 9 AM - 6 PM, Monday to Friday"
              />
            </div>

            <div>
              <Label htmlFor="preferredMeetingLocations">Preferred Meeting Locations</Label>
              <Textarea
                id="preferredMeetingLocations"
                value={formData.preferredMeetingLocations}
                onChange={(e) => handleInputChange('preferredMeetingLocations', e.target.value)}
                placeholder="List safe public places where you prefer to meet buyers (e.g., Shopping malls, Banks, Coffee shops)"
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="additionalInfo">Additional Information (Optional)</Label>
              <Textarea
                id="additionalInfo"
                value={formData.additionalInfo}
                onChange={(e) => handleInputChange('additionalInfo', e.target.value)}
                placeholder="Any additional information about your trading experience or preferences"
                rows={3}
              />
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">Why We Collect This Information</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Ensures compliance with financial regulations</li>
              <li>• Creates a safe and trusted P2P trading environment</li>
              <li>• Helps buyers find reliable sellers in their area</li>
              <li>• Prevents fraud and builds community trust</li>
              <li>• Enables secure face-to-face transactions</li>
            </ul>
          </div>

          <Button 
            type="submit" 
            className="w-full" 
            disabled={loading}
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-current rounded-full border-t-transparent animate-spin" />
                Submitting KYC Information...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Submit KYC Information
              </div>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
