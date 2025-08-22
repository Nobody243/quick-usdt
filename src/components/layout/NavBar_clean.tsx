'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { 
  User, 
  Settings, 
  LogOut, 
  TrendingUp, 
  Shield, 
  Menu,
  X,
  UserCheck,
  Sun,
  Moon,
  Monitor,
  Bell,
  HelpCircle,
  ChevronDown,
  CheckCircle,
  Clock,
  AlertCircle,
  Store
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

interface User {
  id: string
  email: string
  user_metadata: {
    full_name?: string
  }
}

interface Profile {
  id: string
  full_name: string
  email: string
  role: 'buyer' | 'seller'
  kyc_status: 'pending' | 'approved' | 'rejected' | null
  created_at: string
}

interface NavBarProps {
  user?: User
}

export default function NavBar({ user }: NavBarProps) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [notificationCount, setNotificationCount] = useState(3)
  const { theme, setTheme } = useTheme()
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    if (user) {
      fetchProfile()
    } else {
      setLoading(false)
    }
  }, [user])

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/user/profile')
      const result = await response.json()
      
      if (result.success) {
        setProfile(result.data)
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/sign-out', { method: 'POST' })
      router.push('/')
      router.refresh()
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  const handleRoleSwitch = async (newRole: 'buyer' | 'seller') => {
    if (!profile || newRole === profile.role) return

    try {
      const response = await fetch('/api/user/switch-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      })

      const result = await response.json()
      
      if (result.success) {
        setProfile({ ...profile, role: newRole })
        router.refresh()
      } else if (result.requiresKyc) {
        router.push('/dashboard?tab=kyc')
      } else {
        console.error('Role switch failed:', result.error)
      }
    } catch (error) {
      console.error('Error switching role:', error)
    }
  }

  const getKYCStatusBadge = () => {
    if (!profile?.kyc_status) return null

    const statusConfig = {
      pending: { 
        icon: Clock, 
        text: 'KYC Pending',
        className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
      },
      approved: { 
        icon: CheckCircle, 
        text: 'Verified',
        className: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
      },
      rejected: { 
        icon: AlertCircle, 
        text: 'KYC Rejected',
        className: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
      }
    }

    const config = statusConfig[profile.kyc_status]
    if (!config) return null
    
    const IconComponent = config.icon

    return (
      <Badge className={cn('flex items-center gap-1 text-xs font-medium', config.className)}>
        <IconComponent className="w-3 h-3" />
        {config.text}
      </Badge>
    )
  }

  const getUserDisplayName = () => {
    if (profile?.full_name) return profile.full_name
    if (user?.user_metadata?.full_name) return user.user_metadata.full_name
    if (user?.email) return user.email.split('@')[0]
    return 'User'
  }

  const getUserInitials = () => {
    const name = getUserDisplayName()
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  const isVerifiedSeller = profile?.role === 'seller' && profile?.kyc_status === 'approved'
  const canBecomeSeller = profile?.role === 'buyer' && profile?.kyc_status !== 'approved'

  const ThemeToggle = () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="w-9 h-9">
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>
          <Sun className="mr-2 h-4 w-4" />
          Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          <Moon className="mr-2 h-4 w-4" />
          Dark
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          <Monitor className="mr-2 h-4 w-4" />
          System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  const NotificationButton = () => (
    <Button variant="ghost" size="sm" className="relative w-9 h-9">
      <Bell className="h-4 w-4" />
      {notificationCount > 0 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold"
        >
          {notificationCount > 9 ? '9+' : notificationCount}
        </motion.div>
      )}
    </Button>
  )

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 shadow-lg group-hover:shadow-xl transition-all duration-200 group-hover:scale-105">
                <TrendingUp className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold gradient-text-flow hidden sm:block">
                QuickUSDT
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link 
              href="/marketplace" 
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === "/marketplace" ? "text-primary" : "text-muted-foreground"
              )}
            >
              Marketplace
            </Link>
            
            {isVerifiedSeller && (
              <Link 
                href="/seller/ads" 
                className={cn(
                  "text-sm font-medium transition-colors hover:text-primary",
                  pathname === "/seller/ads" ? "text-primary" : "text-muted-foreground"
                )}
              >
                My Ads
              </Link>
            )}
            
            <Link 
              href="/orders" 
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === "/orders" ? "text-primary" : "text-muted-foreground"
              )}
            >
              Orders
            </Link>
            
            <Link 
              href="/support" 
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === "/support" ? "text-primary" : "text-muted-foreground"
              )}
            >
              Support
            </Link>
          </div>

          {/* Right Side */}
          <div className="flex items-center space-x-2">
            {user ? (
              <>
                {/* Desktop Only Actions */}
                <div className="hidden md:flex items-center space-x-2">
                  <ThemeToggle />
                  <NotificationButton />
                  
                  {/* Help Button */}
                  <Button variant="ghost" size="sm" className="w-9 h-9">
                    <HelpCircle className="h-4 w-4" />
                  </Button>
                </div>

                {/* KYC Status Badge */}
                <div className="hidden sm:block">
                  {getKYCStatusBadge()}
                </div>

                {/* Become Seller Button */}
                {canBecomeSeller && (
                  <Button asChild size="sm" className="hidden sm:flex">
                    <Link href="/dashboard?tab=kyc">
                      <Store className="w-4 h-4 mr-2" />
                      Become Seller
                    </Link>
                  </Button>
                )}

                {/* Role Switch - Desktop */}
                {profile && profile.kyc_status === 'approved' && (
                  <div className="hidden lg:flex items-center space-x-2">
                    <Button 
                      variant={profile.role === 'buyer' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleRoleSwitch('buyer')}
                    >
                      <User className="w-4 h-4 mr-2" />
                      Buyer
                    </Button>
                    <Button 
                      variant={profile.role === 'seller' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleRoleSwitch('seller')}
                    >
                      <Store className="w-4 h-4 mr-2" />
                      Seller
                    </Button>
                  </div>
                )}

                {/* User Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-10 w-auto px-3 hover:bg-muted">
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-8 w-8 border-2 border-primary/20">
                          <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                            {getUserInitials()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="hidden sm:flex flex-col items-start text-left">
                          <span className="text-sm font-medium text-foreground">
                            {getUserDisplayName()}
                          </span>
                          {profile?.role === 'seller' && (
                            <Badge variant="outline" className="text-xs">
                              <Store className="w-3 h-3 mr-1" />
                              Seller
                            </Badge>
                          )}
                        </div>
                        <ChevronDown className="h-4 w-4 text-muted-foreground hidden sm:block" />
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-2">
                        <p className="text-sm font-medium leading-none">{getUserDisplayName()}</p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user.email}
                        </p>
                        <div className="flex items-center gap-2">
                          {getKYCStatusBadge()}
                          {profile?.role === 'seller' && (
                            <Badge variant="outline" className="text-xs">
                              <Store className="w-3 h-3 mr-1" />
                              Seller
                            </Badge>
                          )}
                        </div>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    
                    {/* Mobile Role Switch */}
                    {profile && profile.kyc_status === 'approved' && (
                      <div className="lg:hidden p-2 space-y-2">
                        <p className="text-sm font-medium">Profile Mode</p>
                        <div className="flex space-x-2">
                          <Button 
                            variant={profile.role === 'buyer' ? 'default' : 'outline'}
                            size="sm"
                            className="flex-1"
                            onClick={() => handleRoleSwitch('buyer')}
                          >
                            <User className="w-4 h-4 mr-2" />
                            Buyer
                          </Button>
                          <Button 
                            variant={profile.role === 'seller' ? 'default' : 'outline'}
                            size="sm"
                            className="flex-1"
                            onClick={() => handleRoleSwitch('seller')}
                          >
                            <Store className="w-4 h-4 mr-2" />
                            Seller
                          </Button>
                        </div>
                      </div>
                    )}
                    
                    <DropdownMenuSeparator />
                    
                    <DropdownMenuItem onClick={() => router.push('/dashboard')}>
                      <User className="mr-2 h-4 w-4" />
                      <span>Dashboard</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push('/profile')}>
                      <UserCheck className="mr-2 h-4 w-4" />
                      <span>Profile</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push('/settings')}>
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Settings</span>
                    </DropdownMenuItem>

                    {isVerifiedSeller && (
                      <DropdownMenuItem onClick={() => router.push('/seller/dashboard')}>
                        <Store className="mr-2 h-4 w-4" />
                        <span>Seller Dashboard</span>
                      </DropdownMenuItem>
                    )}

                    {canBecomeSeller && (
                      <DropdownMenuItem onClick={() => router.push('/dashboard?tab=kyc')}>
                        <Shield className="mr-2 h-4 w-4" />
                        <span>Complete KYC</span>
                      </DropdownMenuItem>
                    )}
                    
                    <div className="md:hidden">
                      <DropdownMenuSeparator />
                      <DropdownMenuItem>
                        <Bell className="mr-2 h-4 w-4" />
                        <span>Notifications</span>
                        {notificationCount > 0 && (
                          <Badge className="ml-auto">{notificationCount}</Badge>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <HelpCircle className="mr-2 h-4 w-4" />
                        <span>Help & Support</span>
                      </DropdownMenuItem>
                    </div>
                    
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut} className="text-red-600 dark:text-red-400">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Sign out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Mobile Menu Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="md:hidden"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                  {mobileMenuOpen ? (
                    <X className="h-5 w-5" />
                  ) : (
                    <Menu className="h-5 w-5" />
                  )}
                </Button>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <ThemeToggle />
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/auth/signin">Sign In</Link>
                </Button>
                <Button size="sm" asChild className="btn-primary">
                  <Link href="/auth/signup">Get Started</Link>
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        <AnimatePresence>
          {mobileMenuOpen && user && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden border-t border-border/40 py-4 space-y-2"
            >
              <Link 
                href="/marketplace" 
                className={cn(
                  "block px-3 py-2 text-sm font-medium rounded-md transition-colors",
                  pathname === "/marketplace" 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
                onClick={() => setMobileMenuOpen(false)}
              >
                Marketplace
              </Link>
              
              {isVerifiedSeller && (
                <Link 
                  href="/seller/ads" 
                  className={cn(
                    "block px-3 py-2 text-sm font-medium rounded-md transition-colors",
                    pathname === "/seller/ads" 
                      ? "bg-primary/10 text-primary" 
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  My Ads
                </Link>
              )}
              
              <Link 
                href="/orders" 
                className={cn(
                  "block px-3 py-2 text-sm font-medium rounded-md transition-colors",
                  pathname === "/orders" 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
                onClick={() => setMobileMenuOpen(false)}
              >
                Orders
              </Link>
              
              <Link 
                href="/support" 
                className={cn(
                  "block px-3 py-2 text-sm font-medium rounded-md transition-colors",
                  pathname === "/support" 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
                onClick={() => setMobileMenuOpen(false)}
              >
                Support
              </Link>

              {canBecomeSeller && (
                <div className="pt-2">
                  <Button asChild size="sm" className="w-full">
                    <Link href="/dashboard?tab=kyc" onClick={() => setMobileMenuOpen(false)}>
                      <Store className="w-4 h-4 mr-2" />
                      Become Seller
                    </Link>
                  </Button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  )
}
