"use client";

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { 
  Eye, 
  EyeOff, 
  Mail, 
  Lock,
  ArrowRight,
  Home,
  AlertCircle,
  TrendingUp
} from 'lucide-react';

const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

type SignInForm = z.infer<typeof signInSchema>;

export default function SignInForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const { register, handleSubmit, formState: { errors } } = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '', rememberMe: false }
  });

  const onSubmit = async (data: SignInForm) => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/auth/sign-in', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.error || 'Sign in failed');
        return;
      }

      if (result.success) {
        // Set the session in the client to trigger auth state change
        await supabase.auth.setSession({
          access_token: result.session.access_token,
          refresh_token: result.session.refresh_token
        });
        
        toast.success('Welcome back!');
        
        // Use window.location to ensure complete page reload and auth state sync
        window.location.href = '/dashboard';
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
      console.error('Sign in error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className="w-full max-w-md mx-auto"
    >
      <Card className="shadow-2xl auth-card">
        <CardHeader className="pb-8 text-center">
          <div className="flex justify-center mb-6">
            <Link href="/" className="inline-flex items-center space-x-3">
              <div className="flex items-center justify-center w-12 h-12 shadow-lg rounded-xl bg-gradient-to-br from-primary to-primary/80">
                <TrendingUp className="h-7 w-7 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-transparent bg-gradient-to-r from-primary via-primary/90 to-primary/70 bg-clip-text">
                USDT Market
              </span>
            </Link>
          </div>
          <CardTitle className="mb-3 text-3xl font-bold">
            Welcome Back
          </CardTitle>
          <CardDescription className="text-base">
            Sign in to access your professional trading account
          </CardDescription>
        </CardHeader>

        <CardContent className="px-10 pb-10 space-y-10">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="form-group"
            >
              <Label htmlFor="email" className="form-label">
                Email Address
              </Label>
              <div className="relative">
                <Mail className="absolute w-5 h-5 transform -translate-y-1/2 left-5 top-1/2 text-muted-foreground" />
                <Input
                  {...register('email')}
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  className="form-input form-input-with-icon"
                />
              </div>
              {errors.email && (
                <p className="flex items-center mt-2 text-sm text-destructive">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.email.message}
                </p>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7, duration: 0.5 }}
              className="form-group"
            >
              <Label htmlFor="password" className="form-label">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute w-5 h-5 transform -translate-y-1/2 left-5 top-1/2 text-muted-foreground" />
                <Input
                  {...register('password')}
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className="form-input form-input-with-icon-both"
                />
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute transition-colors transform -translate-y-1/2 right-5 top-1/2 text-muted-foreground hover:text-primary"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </motion.button>
              </div>
              {errors.password && (
                <p className="flex items-center mt-2 text-sm text-destructive">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.password.message}
                </p>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.5 }}
              className="flex items-center justify-between pt-2"
            >
              <div className="flex items-center space-x-3">
                <Checkbox {...register('rememberMe')} id="rememberMe" className="mt-0.5" />
                <Label htmlFor="rememberMe" className="text-sm leading-none cursor-pointer text-muted-foreground">
                  Remember me
                </Label>
              </div>
              <Link
                href="/auth/forgot-password"
                className="text-sm font-medium link-animated"
              >
                Forgot password?
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.5 }}
            >
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full btn-primary"
                size="lg"
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-current rounded-full border-t-transparent animate-spin" />
                    <span>Signing in...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <span>Access Trading Platform</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                )}
              </Button>
            </motion.div>
          </form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0, duration: 0.5 }}
            className="space-y-6 text-center"
          >
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-3 bg-background text-muted-foreground">
                  New to USDT Market?
                </span>
              </div>
            </div>
            
            <Link
              href="/auth/sign-up"
              className="inline-flex items-center justify-center w-full text-base font-semibold h-14 btn-outline group"
            >
              Create Professional Account
              <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
            </Link>
            
            <Link
              href="/"
              className="inline-flex items-center justify-center space-x-2 text-sm transition-colors text-muted-foreground hover:text-foreground"
            >
              <Home className="w-4 h-4" />
              <span>Back to Homepage</span>
            </Link>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
