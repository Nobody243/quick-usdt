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
  LogIn
} from 'lucide-react';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    
    window.addEventListener('scroll', handleScroll)
    
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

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

  const authenticatedNavItems = [
    { href: '/marketplace', label: 'Marketplace', icon: TrendingUp },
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
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg shadow-lg bg-primary">
                <TrendingUp className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold text-primary">
                  USDT Market
                </span>
                <span className="-mt-1 text-xs text-muted-foreground">
                  Trusted Trading
                </span>
              </div>
            </Link>
            <div className="w-8 h-8 rounded-full animate-pulse bg-muted" />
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
        <nav className="flex items-center justify-between h-16">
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
                <div className="flex items-center justify-center w-10 h-10 rounded-lg shadow-lg bg-primary">
                  <TrendingUp className="w-6 h-6 text-primary-foreground" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-bold text-primary">
                    USDT Market
                  </span>
                  <span className="-mt-1 text-xs text-muted-foreground">
                    Professional Trading
                  </span>
                </div>
              </Link>
            </motion.div>
          </div>

          {/* Desktop Navigation */}
          <div className="items-center hidden space-x-8 md:flex">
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
                        <IconComponent className="w-4 h-4 transition-transform group-hover:scale-110" />
                        <span>{item.label}</span>
                      </Link>
                    </motion.div>
                  )
                })}
              </>
            ) : (
              // Show marketplace items when signed in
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
                        <IconComponent className="w-4 h-4 transition-transform group-hover:scale-110" />
                        <span>{item.label}</span>
                      </Link>
                    </motion.div>
                  )
                })}

                {/* Dashboard Link */}
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                >
                  <Link
                    href="/dashboard"
                    className={cn(
                      'link-animated flex items-center space-x-2 text-sm font-medium transition-all duration-200 hover:scale-105',
                      pathname === '/dashboard'
                        ? 'text-primary'
                        : 'text-muted-foreground hover:text-primary'
                    )}
                  >
                    <BarChart3 className="w-4 h-4 transition-transform group-hover:scale-110" />
                    <span>Dashboard</span>
                  </Link>
                </motion.div>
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
            
            <div className="items-center hidden space-x-3 sm:flex">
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
                  <Button size="sm" asChild className="shadow-lg btn-primary hover:shadow-xl">
                    <Link href="/auth/sign-in" className="flex items-center space-x-2">
                      <LogIn className="w-4 h-4" />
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
                      <X className="w-5 h-5" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="menu"
                      initial={{ rotate: 90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: -90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Menu className="w-5 h-5" />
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
              className="overflow-hidden border-t md:hidden border-border/40 bg-background/95 backdrop-blur"
            >
              <div className="py-4 space-y-1">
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
                            <IconComponent className="w-5 h-5" />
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
                            <IconComponent className="w-5 h-5" />
                            <span>{item.label}</span>
                          </Link>
                        </motion.div>
                      )
                    })}

                    {/* Dashboard Link */}
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: authenticatedNavItems.length * 0.1, duration: 0.3 }}
                    >
                      <Link
                        href="/dashboard"
                        className={cn(
                          'flex items-center space-x-3 px-3 py-2 rounded-md text-base font-medium transition-all duration-200 hover:text-primary hover:bg-muted',
                          pathname === '/dashboard'
                            ? 'text-primary bg-muted'
                            : 'text-muted-foreground'
                        )}
                        onClick={() => setIsOpen(false)}
                      >
                        <BarChart3 className="w-5 h-5" />
                        <span>Dashboard</span>
                      </Link>
                    </motion.div>

                    {/* About Us Link */}
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: (authenticatedNavItems.length + 1) * 0.1, duration: 0.3 }}
                    >
                      <Link
                        href="/about"
                        className={cn(
                          'flex items-center space-x-3 px-3 py-2 rounded-md text-base font-medium transition-all duration-200 hover:text-primary hover:bg-muted',
                          pathname === '/about'
                            ? 'text-primary bg-muted'
                            : 'text-muted-foreground'
                        )}
                        onClick={() => setIsOpen(false)}
                      >
                        <Users className="w-5 h-5" />
                        <span>About Us</span>
                      </Link>
                    </motion.div>

                    {/* Contact Us Link */}
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: (authenticatedNavItems.length + 2) * 0.1, duration: 0.3 }}
                    >
                      <Link
                        href="/contact"
                        className={cn(
                          'flex items-center space-x-3 px-3 py-2 rounded-md text-base font-medium transition-all duration-200 hover:text-primary hover:bg-muted',
                          pathname === '/contact'
                            ? 'text-primary bg-muted'
                            : 'text-muted-foreground'
                        )}
                        onClick={() => setIsOpen(false)}
                      >
                        <MessageCircle className="w-5 h-5" />
                        <span>Contact Us</span>
                      </Link>
                    </motion.div>
                  </>
                )}
                
                {user ? (
                  <div className="pt-2 space-y-2 border-t">
                    <div className="flex items-center px-4 py-2 space-x-3 text-sm">
                      <div className="flex items-center justify-center flex-shrink-0 w-8 h-8 rounded-full bg-primary/20">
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
                      className="flex items-center w-full px-4 py-3 space-x-3 text-sm text-left transition-colors rounded-md hover:bg-accent/50 text-destructive"
                    >
                      <span>Sign Out</span>
                    </button>
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.3 }}
                    className="flex flex-col pt-4 space-y-2 border-t border-border/40"
                  >
                    <Button size="sm" asChild className="btn-primary">
                      <Link href="/auth/sign-in" className="flex items-center justify-start space-x-2" onClick={() => setIsOpen(false)}>
                        <LogIn className="w-4 h-4" />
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
