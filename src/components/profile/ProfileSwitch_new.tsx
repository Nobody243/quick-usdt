'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { 
  User, 
  Store, 
  TrendingUp, 
  ChevronDown, 
  Star,
  ShoppingCart,
  BarChart3,
  Shield,
  CheckCircle,
  AlertTriangle,
  Zap
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface UserStats {
  totalOrders: number
  completedOrders: number
  rating: number
  totalEarnings?: number
  activeAds?: number
  reviewCount: number
}

interface Profile {
  id: string
  full_name: string
  email: string
  role: 'buyer' | 'seller'
  kyc_status: 'pending' | 'approved' | 'rejected' | null
  created_at: string
}

interface ProfileSwitchProps {
  profile: Profile
  onProfileUpdate: (profile: Profile) => void
  compact?: boolean
}

export function ProfileSwitch({ profile, onProfileUpdate, compact = false }: ProfileSwitchProps) {
  const [stats, setStats] = useState<UserStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [switching, setSwitching] = useState(false)

  useEffect(() => {
    fetchStats()
  }, [profile.role])

  const fetchStats = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/user/stats')
      const result = await response.json()
      
      if (result.success) {
        setStats(result.data)
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRoleSwitch = async (newRole: 'buyer' | 'seller') => {
    if (newRole === profile.role) return

    try {
      setSwitching(true)
      const response = await fetch('/api/user/switch-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      })

      const result = await response.json()
      
      if (result.success) {
        onProfileUpdate({ ...profile, role: newRole })
        await fetchStats()
      }
    } catch (error) {
      console.error('Error switching role:', error)
    } finally {
      setSwitching(false)
    }
  }

  const canSwitchToSeller = profile.kyc_status === 'approved'
  const isSellerMode = profile.role === 'seller'

  const getRoleIcon = (role: 'buyer' | 'seller') => {
    return role === 'seller' ? Store : User
  }

  const getRoleColor = (role: 'buyer' | 'seller', isActive: boolean) => {
    if (role === 'seller') {
      return isActive 
        ? 'bg-primary text-primary-foreground' 
        : 'bg-primary/10 text-primary hover:bg-primary/20'
    }
    return isActive 
      ? 'bg-blue-500 text-white' 
      : 'bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/30'
  }

  const StatCard = ({ icon: Icon, label, value, trend, color = "text-foreground" }: {
    icon: any
    label: string
    value: string | number
    trend?: string
    color?: string
  }) => (
    <div className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
      <div className={cn("p-2 rounded-lg", 
        isSellerMode ? "bg-primary/10 text-primary" : "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
      )}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground truncate">{label}</p>
        {trend && (
          <p className={cn("text-xs", color)}>{trend}</p>
        )}
      </div>
    </div>
  )

  if (compact) {
    return (
      <div className="w-full space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Profile Mode</span>
          <div className="flex items-center space-x-1 p-1 bg-muted rounded-lg">
            <Button
              size="sm"
              variant={!isSellerMode ? "default" : "ghost"}
              className={cn(
                "h-7 px-3 text-xs transition-all duration-200",
                !isSellerMode ? getRoleColor('buyer', true) : getRoleColor('buyer', false)
              )}
              onClick={() => handleRoleSwitch('buyer')}
              disabled={switching}
            >
              <User className="w-3 h-3 mr-1" />
              Buyer
            </Button>
            <Button
              size="sm"
              variant={isSellerMode ? "default" : "ghost"}
              className={cn(
                "h-7 px-3 text-xs transition-all duration-200",
                isSellerMode ? getRoleColor('seller', true) : getRoleColor('seller', false)
              )}
              onClick={() => handleRoleSwitch('seller')}
              disabled={switching || !canSwitchToSeller}
            >
              <Store className="w-3 h-3 mr-1" />
              Seller
            </Button>
          </div>
        </div>
        
        {!canSwitchToSeller && (
          <div className="flex items-center space-x-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-yellow-600" />
            <span className="text-xs text-yellow-700 dark:text-yellow-300">
              Complete KYC to become a seller
            </span>
          </div>
        )}
      </div>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          className={cn(
            "h-10 px-4 transition-all duration-200 border-2",
            isSellerMode 
              ? "border-primary/30 bg-primary/5 hover:bg-primary/10 text-primary" 
              : "border-blue-200 bg-blue-50/50 hover:bg-blue-100/50 text-blue-700 dark:border-blue-800 dark:bg-blue-900/10 dark:hover:bg-blue-900/20 dark:text-blue-400"
          )}
          disabled={switching}
        >
          <div className="flex items-center space-x-2">
            <div className={cn(
              "p-1.5 rounded-lg transition-colors",
              isSellerMode 
                ? "bg-primary/20 text-primary" 
                : "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
            )}>
              {isSellerMode ? (
                <Store className="w-4 h-4" />
              ) : (
                <User className="w-4 h-4" />
              )}
            </div>
            <div className="text-left">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">
                  {isSellerMode ? 'Seller' : 'Buyer'} Mode
                </span>
                {isSellerMode && (
                  <Badge variant="secondary" className="text-xs bg-primary/20 text-primary">
                    <Zap className="w-3 h-3 mr-1" />
                    Pro
                  </Badge>
                )}
              </div>
              {stats && (
                <span className="text-xs text-muted-foreground">
                  {isSellerMode ? `${stats.activeAds || 0} active ads` : `${stats.totalOrders} orders`}
                </span>
              )}
            </div>
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80 p-0" align="end">
        <div className="p-4">
          <DropdownMenuLabel className="px-0 pb-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Switch Profile Mode</span>
              <Badge variant="outline" className="text-xs">
                {isSellerMode ? 'Seller Active' : 'Buyer Active'}
              </Badge>
            </div>
          </DropdownMenuLabel>

          {/* Role Switch Buttons */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                variant={!isSellerMode ? "default" : "outline"}
                className={cn(
                  "w-full h-auto p-4 flex-col space-y-2 transition-all duration-200",
                  !isSellerMode ? getRoleColor('buyer', true) : getRoleColor('buyer', false)
                )}
                onClick={() => handleRoleSwitch('buyer')}
                disabled={switching}
              >
                <User className="w-6 h-6" />
                <div className="text-center">
                  <div className="font-medium">Buyer</div>
                  <div className="text-xs opacity-80">Purchase USDT</div>
                </div>
                {!isSellerMode && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="w-2 h-2 bg-current rounded-full"
                  />
                )}
              </Button>
            </motion.div>

            <motion.div
              whileHover={{ scale: canSwitchToSeller ? 1.02 : 1 }}
              whileTap={{ scale: canSwitchToSeller ? 0.98 : 1 }}
            >
              <Button
                variant={isSellerMode ? "default" : "outline"}
                className={cn(
                  "w-full h-auto p-4 flex-col space-y-2 transition-all duration-200",
                  isSellerMode ? getRoleColor('seller', true) : getRoleColor('seller', false),
                  !canSwitchToSeller && "opacity-50 cursor-not-allowed"
                )}
                onClick={() => handleRoleSwitch('seller')}
                disabled={switching || !canSwitchToSeller}
              >
                <Store className="w-6 h-6" />
                <div className="text-center">
                  <div className="font-medium">Seller</div>
                  <div className="text-xs opacity-80">Sell USDT</div>
                </div>
                {isSellerMode && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="w-2 h-2 bg-current rounded-full"
                  />
                )}
              </Button>
            </motion.div>
          </div>

          {!canSwitchToSeller && (
            <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
              <div className="flex items-start space-x-2">
                <Shield className="w-4 h-4 text-yellow-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                    KYC Verification Required
                  </p>
                  <p className="text-xs text-yellow-700 dark:text-yellow-300">
                    Complete KYC verification to unlock seller features
                  </p>
                </div>
              </div>
            </div>
          )}

          <DropdownMenuSeparator className="my-4" />

          {/* Stats Section */}
          {loading ? (
            <div className="grid grid-cols-2 gap-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-16 bg-muted/50 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : stats ? (
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-foreground">
                {isSellerMode ? 'Seller Stats' : 'Buyer Stats'}
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <StatCard
                  icon={ShoppingCart}
                  label="Total Orders"
                  value={stats.totalOrders}
                />
                <StatCard
                  icon={CheckCircle}
                  label="Completed"
                  value={stats.completedOrders}
                  color="text-green-600"
                />
                <StatCard
                  icon={Star}
                  label="Rating"
                  value={`${stats.rating.toFixed(1)}/5`}
                  trend={`${stats.reviewCount} reviews`}
                />
                {isSellerMode ? (
                  <StatCard
                    icon={Store}
                    label="Active Ads"
                    value={stats.activeAds || 0}
                  />
                ) : (
                  <StatCard
                    icon={TrendingUp}
                    label="This Month"
                    value={Math.floor(stats.totalOrders * 0.3)}
                  />
                )}
              </div>
            </div>
          ) : null}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
