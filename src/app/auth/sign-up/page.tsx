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
import { Badge } from '@/components/ui/badge';
import { useRedirectIfAuthenticated } from '@/lib/auth/routeGuard';
import { supabase } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { 
  Eye, 
  EyeOff, 
  Mail, 
  Lock, 
  User,
  Shield,
  ArrowRight,
  Home,
  CheckCircle,
  TrendingUp,
  Zap,
  CheckCircle2,
  Users,
  Globe,
  AlertCircle
} from 'lucide-react';

const signUpSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  agreeToTerms: z.boolean().refine(val => val === true, 'You must agree to the terms'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type SignUpForm = z.infer<typeof signUpSchema>;

export default function SignUpPage() {
  useRedirectIfAuthenticated();
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);


  const { register, handleSubmit, formState: { errors }, watch } = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { 
      firstName: '', 
      lastName: '',
      email: '', 
      password: '', 
      confirmPassword: '',
      agreeToTerms: false
    }
  });

  const agreeToTerms = watch('agreeToTerms');

  const onSubmit = async (data: SignUpForm) => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/auth/sign-up', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          firstName: data.firstName,
          lastName: data.lastName,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.error || 'Sign up failed');
        return;
      }

      if (result.success) {
        setSuccess(true);
        toast.success('🎉 Account created successfully! Welcome to Quick USDT!');
      }
    } catch (error) {
      toast.error('❌ An unexpected error occurred');
      console.error('Sign up error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen page-gradient flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="auth-card">
              <CardContent className="p-8 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring" }}
                  className="w-16 h-16 mx-auto mb-4 bg-green-500/20 rounded-full flex items-center justify-center"
                >
                  <CheckCircle className="h-8 w-8 text-green-400" />
                </motion.div>
                <h2 className="text-2xl font-bold mb-2">Account Created!</h2>
                <p className="text-muted-foreground mb-6">
                  Your account has been created successfully. Please check your email to verify your account, then you can sign in to start trading.
                </p>
                <div className="space-y-3">
                  <Link href="/auth/sign-in">
                    <Button className="w-full btn-primary">
                      Sign In Now
                    </Button>
                  </Link>
                  <Link href="/">
                    <Button variant="outline" className="w-full">
                      Go to Homepage
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen page-gradient flex items-center justify-center p-4">
      <div className="w-full max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Sign Up Form */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="w-full max-w-md mx-auto lg:mx-0"
          >
            <Card className="auth-card shadow-2xl">
              <CardHeader className="text-center pb-8">
                <div className="flex justify-center mb-6">
                  <Link href="/" className="inline-flex items-center space-x-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/80 shadow-lg">
                      <TrendingUp className="h-7 w-7 text-primary-foreground" />
                    </div>
                    <span className="text-xl font-bold bg-gradient-to-r from-primary via-primary/90 to-primary/70 bg-clip-text text-transparent">
                      USDT Market
                    </span>
                  </Link>
                </div>
                <CardTitle className="text-3xl font-bold mb-3">
                  Join USDT Market
                </CardTitle>
                <CardDescription className="text-base">
                  Create your professional trading account in minutes
                </CardDescription>
              </CardHeader>

            <CardContent className="space-y-8 px-10 pb-10">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                <div className="form-group">
                  <Label htmlFor="firstName" className="form-label">
                    First Name
                  </Label>
                  <div className="relative">
                    <User className="absolute left-5 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      {...register('firstName')}
                      id="firstName"
                      type="text"
                      placeholder="Enter your first name"
                      className="form-input form-input-with-icon"
                    />
                  </div>
                  {errors.firstName && (
                    <p className="text-destructive text-sm flex items-center mt-2">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.firstName.message}
                    </p>
                  )}
                </div>

                <div className="form-group">
                  <Label htmlFor="lastName" className="form-label">
                    Last Name
                  </Label>
                  <div className="relative">
                    <User className="absolute left-5 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      {...register('lastName')}
                      id="lastName"
                      type="text"
                      placeholder="Enter your last name"
                      className="form-input form-input-with-icon"
                    />
                  </div>
                  {errors.lastName && (
                    <p className="text-destructive text-sm flex items-center mt-2">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.lastName.message}
                    </p>
                  )}
                </div>

                <div className="form-group">
                  <Label htmlFor="email" className="form-label">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-5 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      {...register('email')}
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      className="form-input form-input-with-icon"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-destructive text-sm flex items-center mt-2">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="form-group">
                  <Label htmlFor="password" className="form-label">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-5 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      {...register('password')}
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Create a strong password"
                      className="form-input form-input-with-icon-both"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-5 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-destructive text-sm flex items-center mt-2">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <div className="form-group">
                  <Label htmlFor="confirmPassword" className="form-label">
                    Confirm Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-5 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      {...register('confirmPassword')}
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm your password"
                      className="form-input form-input-with-icon-both"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-5 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-destructive text-sm flex items-center mt-2">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                <div className="space-y-5">
                  <div className="flex items-start space-x-3">
                    <Checkbox {...register('agreeToTerms')} id="agreeToTerms" className="mt-1" />
                    <Label htmlFor="agreeToTerms" className="text-sm leading-relaxed text-muted-foreground">
                      I agree to the{' '}
                      <Link href="/terms" className="link-animated">
                        Terms of Service
                      </Link>{' '}
                      and{' '}
                      <Link href="/privacy" className="link-animated">
                        Privacy Policy
                      </Link>
                    </Label>
                  </div>
                  {errors.agreeToTerms && (
                    <p className="text-destructive text-sm">{errors.agreeToTerms.message}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isLoading || !agreeToTerms}
                  className="w-full btn-primary"
                  size="lg"
                >
                  {isLoading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      <span>Creating account...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <span>Create Trading Account</span>
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  )}
                </Button>
              </form>

              <div className="text-center space-y-6">
                <p className="text-muted-foreground">
                  Already have an account?{' '}
                  <Link
                    href="/auth/sign-in"
                    className="link-animated font-semibold"
                  >
                    Sign In
                  </Link>
                </p>
                
                <Link
                  href="/"
                  className="inline-flex items-center space-x-2 text-muted-foreground hover:text-foreground text-sm transition-colors justify-center"
                >
                  <Home className="h-4 w-4" />
                  <span>Go to Homepage</span>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Right Side - Marketing Content */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="hidden lg:block space-y-8"
        >
          <div className="space-y-6">
            <Badge variant="outline" className="px-4 py-2 text-sm font-medium">
              <Users className="h-4 w-4 mr-2" />
              Join 10M+ Global Traders
            </Badge>
            <h1 className="text-5xl font-bold leading-tight">
              Start Your{' '}
              <span className="bg-gradient-to-r from-primary via-primary/90 to-primary/70 bg-clip-text text-transparent">
                Crypto Journey
              </span>{' '}
              Today
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Join the world's most trusted USDT trading platform. Access professional tools, 
              advanced security, and global liquidity from day one.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {[
              {
                icon: Globe,
                title: 'Global Reach',
                description: 'Trade 24/7 with users from 180+ countries worldwide'
              },
              {
                icon: Zap,
                title: 'Instant Trading',
                description: 'Lightning-fast order execution and settlement'
              },
              {
                icon: CheckCircle2,
                title: 'Verified Platform',
                description: 'Fully regulated and compliant trading environment'
              }
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="flex items-start space-x-4 p-4 rounded-xl bg-card/30 backdrop-blur border border-border/50"
              >
                <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="p-6 rounded-xl bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20"
          >
            <h3 className="font-bold text-lg mb-2 text-foreground">🎁 Welcome Bonus</h3>
            <p className="text-muted-foreground mb-4">
              Get started with a $50 bonus when you complete your first trade. Limited time offer!
            </p>
            <Badge className="bg-primary text-primary-foreground">
              New User Exclusive
            </Badge>
          </motion.div>
        </motion.div>
      </div>
    </div>
  </div>
  );
}
