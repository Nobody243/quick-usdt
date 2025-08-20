"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import type { User, AuthChangeEvent, Session } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  loading: boolean;
}

export function useAuth(): AuthState {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getSession = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) {
        console.error('Error getting session:', error.message);
      }
      setUser(session?.user ?? null);
      setLoading(false);
    };

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event: AuthChangeEvent, session: Session | null) => {
        console.log('Auth state changed:', event, session?.user?.email);
        setUser(session?.user ?? null);
        setLoading(false);
        
        // Force a small delay to ensure state propagation
        if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
          setTimeout(() => {
            setUser(session?.user ?? null);
          }, 100);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  return { user, loading };
}

export function useRequireAuth() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/sign-in');
    }
  }, [user, loading, router]);

  return { user, loading };
}

export function useRedirectIfAuthenticated() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  return { user, loading };
}

export async function signOut() {
  try {
    const response = await fetch('/api/auth/sign-out', {
      method: 'POST',
    });

    if (response.ok) {
      // Also sign out from Supabase client to update state
      await supabase.auth.signOut();
      window.location.href = '/';
    } else {
      console.error('Error signing out');
      throw new Error('Sign out failed');
    }
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
}
