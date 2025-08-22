// =================================================================
// DATABASE SCHEMA TYPES FOR QUICKUSDT P2P MARKETPLACE
// =================================================================
// These types match the exact database schema structure

// =================================================================
// CORE USER TYPES
// =================================================================

export interface UserProfile {
  id: string;
  user_id: string;
  
  // Basic Information
  email?: string;
  full_name?: string;
  phone?: string;
  bio?: string;
  
  // Role and Status
  role: 'buyer' | 'seller' | 'admin';
  kyc_status: 'not_submitted' | 'pending' | 'verified' | 'rejected';
  
  // Trading Information
  rating: number; // DECIMAL(3,2) - 0.0 to 5.0
  total_trades: number;
  
  // Preferences
  preferred_currency?: string;
  trading_preferences?: Record<string, any>;
  notification_settings?: {
    email?: boolean;
    push?: boolean;
    sms?: boolean;
  };
  
  // KYC Data Storage
  kyc_documents?: Record<string, any>;
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

// =================================================================
// KYC SYSTEM TYPES
// =================================================================

export interface KYCSubmission {
  id: string;
  user_id: string;
  
  // Personal Information (matches KYCForm)
  full_name: string;
  email: string;
  cnic_number: string;
  phone_number: string;
  date_of_birth?: string; // DATE type
  occupation?: string;
  
  // Address Information
  address: string;
  city: string;
  state?: string;
  country: string;
  postal_code?: string;
  
  // Trading Information
  working_hours?: string;
  preferred_meeting_locations?: string;
  additional_info?: string;
  
  // Review Status
  status: 'pending' | 'approved' | 'rejected' | 'under_review';
  submitted_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
  review_notes?: string;
  rejection_reason?: string;
  
  // Document Storage
  document_urls?: Record<string, string>;
  documents_metadata?: Record<string, any>;
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

// KYC Form Data (for frontend forms)
export interface KYCFormData {
  fullName: string;
  email: string;
  cnicNumber: string;
  phoneNumber: string;
  address: string;
  city: string;
  state?: string;
  country: string;
  postalCode?: string;
  dateOfBirth?: string;
  occupation?: string;
  workingHours?: string;
  preferredMeetingLocations?: string;
  additionalInfo?: string;
}

// Enhanced KYC submission with reviewer info (for admin API)
export interface ReviewerProfile {
  user_id: string;
  full_name: string | null;
  email: string | null;
}

export interface EnhancedKYCSubmission extends KYCSubmission {
  reviewer: ReviewerProfile | null;
}

// =================================================================
// MARKETPLACE TYPES
// =================================================================

export interface SellerAd {
  id: string;
  seller_id: string;
  
  // Ad Content
  title: string;
  description?: string;
  
  // Trading Details
  usdt_amount: number; // DECIMAL(15,2)
  min_order: number; // DECIMAL(15,2)
  max_order: number; // DECIMAL(15,2)
  rate_per_usdt: number; // DECIMAL(10,4)
  currency: string; // DEFAULT 'PKR'
  
  // Trading Preferences
  payment_methods: string[];
  meeting_locations: string[];
  available_hours?: string;
  trading_terms?: string;
  
  // Ad Management
  status: 'active' | 'paused' | 'inactive' | 'deleted';
  auto_reply_message?: string;
  requires_verification: boolean;
  
  // Analytics
  views_count: number;
  orders_count: number;
  
  // Timestamps
  created_at: string;
  updated_at: string;
  expires_at?: string;
}

export interface Order {
  id: string;
  buyer_id: string;
  seller_id: string;
  ad_id?: string;
  
  // Order Details
  usdt_amount: number; // DECIMAL(15,2)
  rate_per_usdt: number; // DECIMAL(10,4)
  total_amount: number; // DECIMAL(15,2)
  currency: string;
  
  // Status Tracking
  status: 'pending' | 'accepted' | 'in_progress' | 'payment_pending' | 
          'payment_confirmed' | 'completed' | 'cancelled' | 'disputed';
  
  // Meeting Details
  meeting_location?: string;
  meeting_time?: string;
  payment_method?: string;
  payment_details?: Record<string, any>;
  
  // Communication
  buyer_notes?: string;
  seller_notes?: string;
  admin_notes?: string;
  
  // Timestamps
  created_at: string;
  updated_at: string;
  accepted_at?: string;
  completed_at?: string;
  cancelled_at?: string;
}

// =================================================================
// REVIEW SYSTEM TYPES
// =================================================================

export interface Review {
  id: string;
  reviewer_id: string;
  reviewee_id: string;
  order_id?: string;
  
  // Review Content
  rating: number; // 1-5
  comment?: string;
  
  // Review Type
  review_type: 'trade' | 'service' | 'general';
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

// Simple review form data (matches /api/reviews/simple)
export interface SimpleReviewData {
  reviewee_id: string;
  rating: number;
  comment?: string;
  order_id?: string;
}

// =================================================================
// ADDITIONAL MARKETPLACE TYPES
// =================================================================

export interface UserFavorite {
  id: string;
  user_id: string;
  seller_id: string;
  created_at: string;
}

export interface OrderMessage {
  id: string;
  order_id: string;
  sender_id: string;
  
  message: string;
  message_type: 'text' | 'image' | 'system';
  attachment_url?: string;
  
  is_read: boolean;
  created_at: string;
}

export interface OrderDispute {
  id: string;
  order_id: string;
  reporter_id: string;
  
  reason: string;
  description: string;
  evidence_urls: string[];
  
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  resolution?: string;
  resolved_by?: string;
  resolved_at?: string;
  
  created_at: string;
  updated_at: string;
}

// =================================================================
// ADMIN SYSTEM TYPES
// =================================================================

export interface AdminNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  data?: Record<string, any>;
  read: boolean;
  created_at: string;
  read_at?: string;
}

// Admin KYC review data (matches /api/admin/kyc/review)
export interface KYCReviewData {
  submission_id: string;
  status: 'approved' | 'rejected' | 'under_review';
  review_notes?: string;
  rejection_reason?: string;
}

// =================================================================
// API RESPONSE TYPES
// =================================================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  details?: any;
}

// User stats (matches /api/user/stats)
export interface UserStats {
  buyer: {
    totalPurchases: number;
    totalSpent: number;
    activeOrders: number;
    favoritesSellers: number;
  };
  seller: {
    totalSales: number;
    totalEarned: number;
    activeAds: number;
    rating: number;
    totalReviews: number;
  };
}

// Admin KYC stats (matches /api/admin/kyc/submissions)
export interface KYCStats {
  total: number;
  pending: number;
  under_review: number;
  approved: number;
  rejected: number;
}

// KYC submissions API response
export interface KYCSubmissionsResponse {
  success: boolean;
  data: EnhancedKYCSubmission[];
  stats: KYCStats;
  message: string;
}

// KYC review API response
export interface KYCReviewResponse {
  success: boolean;
  message: string;
  data: {
    submission_id: string;
    status: 'approved' | 'rejected' | 'under_review';
    reviewed_at: string;
    reviewed_by: string;
  };
}

// =================================================================
// VIEW TYPES (Database Views)
// =================================================================

export interface AdminKYCOverview {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone_number: string;
  city: string;
  country: string;
  status: string;
  submitted_at: string;
  reviewed_at?: string;
  review_notes?: string;
  rejection_reason?: string;
  user_registered_at: string;
  current_role: string;
  profile_kyc_status: string;
  reviewer_name?: string;
}

export interface TradingStats {
  user_id: string;
  full_name?: string;
  role: string;
  rating: number;
  total_trades: number;
  total_ads: number;
  active_ads: number;
  orders_as_buyer: number;
  orders_as_seller: number;
  total_reviews: number;
  average_rating_received: number;
}

// =================================================================
// FORM VALIDATION TYPES
// =================================================================

// Countries list for KYC form
export const COUNTRIES = [
  'Afghanistan', 'Albania', 'Algeria', 'Argentina', 'Australia', 'Austria', 
  'Bangladesh', 'Belgium', 'Brazil', 'Canada', 'China', 'Colombia', 'Denmark', 
  'Egypt', 'France', 'Germany', 'Ghana', 'India', 'Indonesia', 'Iran', 'Iraq', 
  'Italy', 'Japan', 'Jordan', 'Kenya', 'Malaysia', 'Mexico', 'Netherlands', 
  'Nigeria', 'Pakistan', 'Philippines', 'Poland', 'Russia', 'Saudi Arabia', 
  'South Africa', 'Spain', 'Sweden', 'Switzerland', 'Thailand', 'Turkey', 
  'Ukraine', 'United Kingdom', 'United States', 'Vietnam'
] as const;

export type Country = typeof COUNTRIES[number];

// Payment methods for ads
export const PAYMENT_METHODS = [
  'Bank Transfer', 'JazzCash', 'EasyPaisa', 'Cash', 'Online Banking'
] as const;

export type PaymentMethod = typeof PAYMENT_METHODS[number];

// =================================================================
// DATABASE UTILITY TYPES
// =================================================================

export interface DatabaseError {
  code: string;
  message: string;
  details?: string;
  hint?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// =================================================================
// END OF DATABASE TYPES
// =================================================================
// All types are already exported with 'export interface' above
// No need for additional export statements
