"use client";

import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { 
  Users, 
  MessageCircle, 
  Home,
  BarChart3,
  Plus,
  TrendingUp,
  LogIn,
  LogOut,
  Settings,
  Menu,
  X
} from 'lucide-react';

interface MobileMenuProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  user: any;
  onSignOut: () => void;
}

export default function MobileMenu({ isOpen, setIsOpen, user, onSignOut }: MobileMenuProps) {
  const pathname = usePathname();

  const publicNavItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/about', label: 'About Us', icon: Users },
    { href: '/contact', label: 'Contact Us', icon: MessageCircle }
  ];

  const authenticatedNavItems = [
    { href: '/marketplace', label: 'Marketplace', icon: TrendingUp },
    { href: '/create-ad', label: 'Create Ad', icon: Plus }
  ];

  return (
    <>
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
                  <div className="pt-4 border-t border-border/40">
                    <Link
                      href="/profile"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center w-full px-4 py-3 space-x-3 text-sm text-left transition-colors rounded-md hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Profile</span>
                    </Link>
                  </div>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      onSignOut();
                    }}
                    className="flex items-center w-full px-4 py-3 space-x-3 text-sm text-left transition-colors rounded-md hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 dark:text-red-400"
                  >
                    <LogOut className="w-4 h-4" />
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
    </>
  );
}
