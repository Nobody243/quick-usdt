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
import  ProfileSwitch  from '@/components/profile/ProfileSwitch'
import { Container } from '@/components/ui/container'
import { 
  User, 
  Settings, 
  LogOut, 
  TrendingUp, 
  Shield, 
  Menu,
  X,
  UserCheck,
  Star,
  ShoppingCart,
  Store,
  BarChart3,
  Clock,
  Sun,
  Moon,
  Monitor,
  Bell,
  HelpCircle,
  ChevronDown,
  CheckCircle,
  AlertCircle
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

const navigationItems = [
  { name: 'Trading', href: '/trading', icon: TrendingUp, description: 'Live market trading' },
  { name: 'P2P', href: '/p2p', icon: BarChart3, description: 'Peer-to-peer exchange' },
  { name: 'Orders', href: '/orders', icon: ShoppingCart, description: 'Your order history' },
  { name: 'Wallet', href: '/wallet', icon: Star, description: 'Manage your funds' },
]

const sellerNavigationItems = [
  { name: 'My Ads', href: '/seller/ads', icon: Store, description: 'Manage your listings' },
  { name: 'Orders', href: '/seller/orders', icon: Clock, description: 'Track seller orders' },
  { name: 'Analytics', href: '/seller/analytics', icon: BarChart3, description: 'Performance insights' },
]

interface NavBarProps {
  user?: User
}

export default function NavBar({ user }: NavBarProps) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [notificationCount, setNotificationCount] = useState(3) // Mock data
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
      await fetch('/api/auth/signout', { method: 'POST' })
      router.push('/')
      router.refresh()
    } catch (error) {
      console.error('Error signing out:', error)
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

  const isSellerMode = profile?.role === 'seller'
  const currentNavItems = isSellerMode ? [...navigationItems, ...sellerNavigationItems] : navigationItems

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={cn(
      "flex gap-1",
      mobile ? "flex-col space-y-1" : "items-center"
    )}>
      {currentNavItems.map((item) => {
        const isActive = pathname === item.href
        const IconComponent = item.icon
        
        return (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              "group relative flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200",
              mobile ? "w-full justify-start" : "justify-center",
              isActive 
                ? "bg-primary/10 text-primary shadow-sm" 
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
            onClick={() => mobile && setMobileMenuOpen(false)}
          >
            <IconComponent className="w-4 h-4" />
            <span>{item.name}</span>
            {!mobile && item.description && (
              <div className="absolute z-50 px-2 py-1 mb-2 text-xs text-white transition-opacity transform -translate-x-1/2 bg-gray-900 rounded-md opacity-0 pointer-events-none bottom-full left-1/2 group-hover:opacity-100 whitespace-nowrap">
                {item.description}
              </div>
            )}
            {isActive && (
              <motion.div
                layoutId="activeTab"
                className="absolute inset-0 border rounded-lg bg-primary/5 border-primary/20"
                transition={{ type: "spring", duration: 0.4, bounce: 0.3 }}
              />
            )}
          </Link>
        )
      })}
    </div>
  )

  const ThemeToggle = () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="w-9 h-9">
          <Sun className="w-4 h-4 transition-all scale-100 rotate-0 dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute w-4 h-4 transition-all scale-0 rotate-90 dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>
          <Sun className="w-4 h-4 mr-2" />
          Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          <Moon className="w-4 h-4 mr-2" />
          Dark
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          <Monitor className="w-4 h-4 mr-2" />
          System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  const NotificationButton = () => (
    <Button variant="ghost" size="sm" className="relative w-9 h-9">
      <Bell className="w-4 h-4" />
      {notificationCount > 0 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute flex items-center justify-center w-5 h-5 text-xs font-bold rounded-full -top-1 -right-1 bg-primary text-primary-foreground"
        >
          {notificationCount > 9 ? '9+' : notificationCount}
        </motion.div>
      )}
    </Button>
  )

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <Container>
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-4">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="flex items-center justify-center w-10 h-10 transition-all duration-200 shadow-lg rounded-xl bg-gradient-to-br from-primary to-primary/80 group-hover:shadow-xl group-hover:scale-105">
                <TrendingUp className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="hidden text-xl font-bold gradient-text-flow sm:block">
                QuickUSDT
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="items-center hidden space-x-2 lg:flex">
            <NavLinks />
          </div>

          {/* Right Side */}
          <div className="flex items-center space-x-2">
            {user ? (
              <>
                <div className="items-center hidden space-x-2 md:flex">
                  <ThemeToggle />
                  <NotificationButton />
                  
                  {/* Help Button */}
                  <Button variant="ghost" size="sm" className="w-9 h-9">
                    <HelpCircle className="w-4 h-4" />
                  </Button>
                </div>

                {/* Profile Switch Component */}
                {profile && (
                  <div className="hidden md:block">
                    <ProfileSwitch 
                      currentProfile={profile}
                      onProfileChange={fetchProfile}
                    />
                  </div>
                )}

                {/* User Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative w-auto h-10 px-3 hover:bg-muted">
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-8 h-8 border-2 border-primary/20">
                          <AvatarFallback className="text-sm font-semibold bg-primary/10 text-primary">
                            {getUserInitials()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-col items-start hidden text-left md:flex">
                          <span className="text-sm font-medium text-foreground">
                            {getUserDisplayName()}
                          </span>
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
                        <ChevronDown className="hidden w-4 h-4 text-muted-foreground md:block" />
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
                    
                    {/* Mobile Profile Switch */}
                    {profile && (
                      <div className="p-2 md:hidden">
                        <ProfileSwitch 
                          currentProfile={profile} 
                          onProfileChange={fetchProfile}
                          compact
                        />
                      </div>
                    )}
                    
                    <DropdownMenuItem onClick={() => router.push('/dashboard')}>
                      <User className="w-4 h-4 mr-2" />
                      <span>Dashboard</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push('/profile')}>
                      <UserCheck className="w-4 h-4 mr-2" />
                      <span>Profile</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push('/settings')}>
                      <Settings className="w-4 h-4 mr-2" />
                      <span>Settings</span>
                    </DropdownMenuItem>
                    
                    <div className="md:hidden">
                      <DropdownMenuSeparator />
                      <DropdownMenuItem>
                        <Bell className="w-4 h-4 mr-2" />
                        <span>Notifications</span>
                        {notificationCount > 0 && (
                          <Badge className="ml-auto">{notificationCount}</Badge>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <HelpCircle className="w-4 h-4 mr-2" />
                        <span>Help & Support</span>
                      </DropdownMenuItem>
                    </div>
                    
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut} className="text-red-600 dark:text-red-400">
                      <LogOut className="w-4 h-4 mr-2" />
                      <span>Sign out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Mobile Menu Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="lg:hidden"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                  {mobileMenuOpen ? (
                    <X className="w-5 h-5" />
                  ) : (
                    <Menu className="w-5 h-5" />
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

        {/* Mobile Navigation */}
        <AnimatePresence>
          {mobileMenuOpen && user && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="py-4 border-t lg:hidden border-border/40"
            >
              <NavLinks mobile />
            </motion.div>
          )}
        </AnimatePresence>
      </Container>
    </nav>
  )
}
