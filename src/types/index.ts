export interface User {
  id: string
  email: string
  username?: string
  avatar_url?: string
  location?: string
  full_name?: string
  created_at: string
}


export interface Ad {
  id: string
  user_id: string
  title: string
  description: string
  type: 'buy' | 'sell'
  amount: number
  price_usdt: number
  payment_methods: string[]
  min_transaction?: number
  max_transaction?: number
  is_sponsored: boolean
  status: 'active' | 'paused' | 'completed'
  expires_at?: string
  created_at: string
  updated_at: string
  user?: User
}

export interface Transaction {
  id: string
  buyer_id: string
  seller_id: string
  ad_id: string
  amount: number
  rate: number
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'disputed'
  created_at: string
  updated_at: string
  
  // Relations
  buyer?: User
  seller?: User
  ad?: Ad
  messages?: Message[]
  review?: Review
}

export interface Review {
  id: string
  reviewer_id: string
  reviewee_id: string
  transaction_id: string
  rating: 1 | 2 | 3 | 4 | 5
  comment?: string
  created_at: string
  
  // Relations
  reviewer?: User
  reviewee?: User
  transaction?: Transaction
}

export interface Message {
  id: string
  sender_id: string
  receiver_id: string
  transaction_id: string
  content: string
  created_at: string
  
  // Relations
  sender?: User
  receiver?: User
  transaction?: Transaction
}

export interface PaymentMethod {
  id: string
  user_id: string
  method_name: string
  details: Record<string, unknown>
  is_verified: boolean
  created_at: string
  
  // Relations
  user?: User
}

// API Response types
export interface ApiResponse<T = unknown> {
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T = unknown> {
  data: T[]
  count: number
  page: number
  limit: number
  total_pages: number
}

// Form types
export interface CreateAdForm {
  title: string
  description: string
  type: 'buy' | 'sell'
  amount: number
  price_usdt: number
  payment_methods: string[]
  is_sponsored?: boolean
}

export interface AuthForm {
  email: string
  password: string
  username?: string
}

export interface ProfileForm {
  username: string
  location?: string
  avatar_url?: string
}

// Filter types
export interface AdFilters {
  type?: 'buy' | 'sell'
  payment_method?: string
  min_amount?: number
  max_amount?: number
  min_rate?: number
  max_rate?: number
  location?: string
  search?: string
}

export interface TransactionFilters {
  status?: Transaction['status']
  type?: 'buy' | 'sell'
  date_from?: string
  date_to?: string
}
