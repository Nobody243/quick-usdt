"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Container } from '@/components/ui/container';
import { useAuth, signOut } from '@/lib/auth/routeGuard';
import { cn } from '@/lib/utils';

// Import components
import NavbarLogo from './components/NavbarLogo';
import DesktopNavigation from './components/DesktopNavigation';
import DesktopAuthSection from './components/DesktopAuthSection';
import MobileMenu from './components/MobileMenu';
import NavbarLoading from './components/NavbarLoading';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, loading } = useAuth();
  const router = useRouter();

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

  if (loading) {
    return <NavbarLoading />;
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
            <NavbarLogo />
          </div>

          {/* Desktop Navigation */}
          <DesktopNavigation user={user} />

          {/* Desktop Auth Section + Mobile Menu Button */}
          <div className="flex items-center">
            <DesktopAuthSection user={user} onSignOut={handleSignOut} />
            <MobileMenu 
              isOpen={isOpen} 
              setIsOpen={setIsOpen} 
              user={user} 
              onSignOut={handleSignOut} 
            />
          </div>
        </nav>
      </Container>
    </motion.header>
  );
}
