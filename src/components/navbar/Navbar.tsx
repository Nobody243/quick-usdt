"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Container } from '@/components/ui/container';
import { UserMenu } from '@/components/navbar/UserMenu';
import { useAuth, signOut } from '@/lib/auth/routeGuard';
import { cn } from '@/lib/utils';
import { 
  Menu, 
  X, 
  Shield, 
  Users, 
  MessageCircle, 
  Home,
  BarChart3,
  Plus,
  TrendingUp,
  LogIn,
  ChevronDown
} from 'lucide-react';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showNavDropdown, setShowNavDropdown] = useState(false);
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    
    const handleClickOutside = (event: MouseEvent) => {
      if (showNavDropdown && !(event.target as Element).closest('.nav-dropdown')) {
        setShowNavDropdown(false);
      }
    }
    
    window.addEventListener('scroll', handleScroll)
    document.addEventListener('mousedown', handleClickOutside)
    
    return () => {
      window.removeEventListener('scroll', handleScroll)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showNavDropdown])

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push('/auth/sign-in');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const publicNavItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/about', label: 'About Us', icon: Users },
    { href: '/contact', label: 'Contact Us', icon: MessageCircle }
  ];

  const navMenuItems = [
    { href: '/dashboard', label: 'Dashboard', icon: BarChart3 },
    { href: '/about', label: 'About Us', icon: Users },
    { href: '/contact', label: 'Contact Us', icon: MessageCircle }
  ];

  const authenticatedNavItems = [
    { href: '/ads', label: 'Marketplace', icon: TrendingUp },
    { href: '/create-ad', label: 'Create Ad', icon: Plus }
  ];

  if (loading) {
    return (
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      >
        <Container>
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center space-x-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary shadow-lg">
                <TrendingUp className="h-6 w-6 text-primary-foreground" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold text-primary">
                  USDT Market
                </span>
                <span className="text-xs text-muted-foreground -mt-1">
                  Trusted Trading
                </span>
              </div>
            </Link>
            <div className="h-8 w-8 animate-pulse bg-muted rounded-full" />
          </div>
        </Container>
      </motion.header>
    );
  }

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={cn(
        "sticky top-0 z-50 w-full border-b border-border/40 transition-all duration-300",
        scrolled 
          ? "bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-lg" 
          : "bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      )}
    >
      <Container>
        <nav className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Link href="/" className="flex items-center space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary shadow-lg">
                  <TrendingUp className="h-6 w-6 text-primary-foreground" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-bold text-primary">
                    USDT Market
                  </span>
                  <span className="text-xs text-muted-foreground -mt-1">
                    Professional Trading
                  </span>
                </div>
              </Link>
            </motion.div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {!user ? (
              // Show direct links when not signed in
              <>
                {publicNavItems.map((item, index) => {
                  const IconComponent = item.icon
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
                    >
                      <Link
                        href={item.href}
                        className={cn(
                          'link-animated flex items-center space-x-2 text-sm font-medium transition-all duration-200 hover:scale-105',
                          pathname === item.href
                            ? 'text-primary'
                            : 'text-muted-foreground hover:text-primary'
                        )}
                      >
                        <IconComponent className="h-4 w-4 group-hover:scale-110 transition-transform" />
                        <span>{item.label}</span>
                      </Link>
                    </motion.div>
                  )
                })}
              </>
            ) : (
              // Show marketplace items and menu when signed in
              <>
                {/* Direct Marketplace Links */}
                {authenticatedNavItems.map((item, index) => {
                  const IconComponent = item.icon
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
                    >
                      <Link
                        href={item.href}
                        className={cn(
                          'link-animated flex items-center space-x-2 text-sm font-medium transition-all duration-200 hover:scale-105',
                          pathname === item.href
                            ? 'text-primary'
                            : 'text-muted-foreground hover:text-primary'
                        )}
                      >
                        <IconComponent className="h-4 w-4 group-hover:scale-110 transition-transform" />
                        <span>{item.label}</span>
                      </Link>
                    </motion.div>
                  )
                })}

                {/* Menu Dropdown for other items */}
                <div className="relative nav-dropdown">
                  <motion.button
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                    onClick={() => setShowNavDropdown(!showNavDropdown)}
                    className="flex items-center space-x-2 text-sm font-medium transition-all duration-200 hover:text-primary hover:scale-105 relative group"
                  >
                    <span>Menu</span>
                    <motion.div
                      animate={{ rotate: showNavDropdown ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </motion.div>
                  </motion.button>

                  <AnimatePresence>
                    {showNavDropdown && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full left-0 mt-2 w-48 bg-card/95 backdrop-blur-md border border-border/40 rounded-lg shadow-lg z-50"
                      >
                        <div className="py-2">
                          {navMenuItems.map((item, index) => {
                            const IconComponent = item.icon;
                            return (
                              <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setShowNavDropdown(false)}
                                className={cn(
                                  'flex items-center space-x-3 px-4 py-3 text-sm font-medium transition-all duration-200 hover:bg-accent/50 hover:text-primary',
                                  pathname === item.href
                                    ? 'text-primary bg-accent/30'
                                    : 'text-muted-foreground'
                                )}
                              >
                                <IconComponent className="h-4 w-4" />
                                <span>{item.label}</span>
                              </Link>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}
          </div>

          {/* Desktop Auth Section */}
          <div className="flex items-center space-x-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.8 }}
            >
              <ThemeToggle />
            </motion.div>
            
            <div className="hidden sm:flex items-center space-x-3">
              {user ? (
                <UserMenu user={user} onSignOut={handleSignOut} />
              ) : (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9, duration: 0.5 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button size="sm" asChild className="btn-primary shadow-lg hover:shadow-xl">
                    <Link href="/auth/sign-in" className="flex items-center space-x-2">
                      <LogIn className="h-4 w-4" />
                      <span>Sign In</span>
                    </Link>
                  </Button>
                </motion.div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 1.1 }}
            >
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setIsOpen(!isOpen)}
              >
                <AnimatePresence mode="wait">
                  {isOpen ? (
                    <motion.div
                      key="close"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <X className="h-5 w-5" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="menu"
                      initial={{ rotate: 90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: -90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Menu className="h-5 w-5" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </Button>
            </motion.div>
          </div>
        </nav>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="md:hidden border-t border-border/40 bg-background/95 backdrop-blur overflow-hidden"
            >
              <div className="space-y-1 py-4">
                {!user ? (
                  // Public navigation for non-signed in users
                  <>
                    {publicNavItems.map((item, index) => {
                      const IconComponent = item.icon
                      return (
                        <motion.div
                          key={item.href}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1, duration: 0.3 }}
                        >
                          <Link
                            href={item.href}
                            className={cn(
                              'flex items-center space-x-3 px-3 py-2 rounded-md text-base font-medium transition-all duration-200 hover:text-primary hover:bg-muted',
                              pathname === item.href
                                ? 'text-primary bg-muted'
                                : 'text-muted-foreground'
                            )}
                            onClick={() => setIsOpen(false)}
                          >
                            <IconComponent className="h-5 w-5" />
                            <span>{item.label}</span>
                          </Link>
                        </motion.div>
                      )
                    })}
                  </>
                ) : (
                  // Authenticated navigation
                  <>
                    {/* Marketplace Items */}
                    {authenticatedNavItems.map((item, index) => {
                      const IconComponent = item.icon
                      return (
                        <motion.div
                          key={item.href}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1, duration: 0.3 }}
                        >
                          <Link
                            href={item.href}
                            className={cn(
                              'flex items-center space-x-3 px-3 py-2 rounded-md text-base font-medium transition-all duration-200 hover:text-primary hover:bg-muted',
                              pathname === item.href
                                ? 'text-primary bg-muted'
                                : 'text-muted-foreground'
                            )}
                            onClick={() => setIsOpen(false)}
                          >
                            <IconComponent className="h-5 w-5" />
                            <span>{item.label}</span>
                          </Link>
                        </motion.div>
                      )
                    })}

                    {/* Menu Items */}
                    {navMenuItems.map((item, index) => {
                      const IconComponent = item.icon
                      return (
                        <motion.div
                          key={item.href}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: (authenticatedNavItems.length + index) * 0.1, duration: 0.3 }}
                        >
                          <Link
                            href={item.href}
                            className={cn(
                              'flex items-center space-x-3 px-3 py-2 rounded-md text-base font-medium transition-all duration-200 hover:text-primary hover:bg-muted',
                              pathname === item.href
                                ? 'text-primary bg-muted'
                                : 'text-muted-foreground'
                            )}
                            onClick={() => setIsOpen(false)}
                          >
                            <IconComponent className="h-5 w-5" />
                            <span>{item.label}</span>
                          </Link>
                        </motion.div>
                      )
                    })}
                  </>
                )}
                
                {user ? (
                  <div className="pt-2 border-t space-y-2">
                    <div className="flex items-center space-x-3 px-4 py-2 text-sm">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-semibold text-primary">
                          {user.email?.[0]?.toUpperCase()}
                        </span>
                      </div>
                      <span className="font-medium truncate">{user.email}</span>
                    </div>
                    <button
                      onClick={() => {
                        setIsOpen(false);
                        handleSignOut();
                      }}
                      className="w-full flex items-center space-x-3 text-sm py-3 px-4 rounded-md hover:bg-accent/50 transition-colors text-destructive text-left"
                    >
                      <span>Sign Out</span>
                    </button>
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.3 }}
                    className="flex flex-col space-y-2 pt-4 border-t border-border/40"
                  >
                    <Button size="sm" asChild className="btn-primary">
                      <Link href="/auth/sign-in" className="flex items-center space-x-2 justify-start" onClick={() => setIsOpen(false)}>
                        <LogIn className="h-4 w-4" />
                        <span>Sign In</span>
                      </Link>
                    </Button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Container>
    </motion.header>
  );
}
