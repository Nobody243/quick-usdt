"use client";

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useRedirectIfAuthenticated } from '@/lib/auth/routeGuard';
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


  const { register, handleSubmit, formState: { errors }, watch, control } = useForm<SignUpForm>({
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
    console.log('Form submitted with data:', data);
    setIsLoading(true);
    
    try {
      const requestBody = {
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
      };
      console.log('Sending request to API with body:', requestBody);

      const response = await fetch('/api/debug-signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);
      console.log('Response content-type:', response.headers.get('content-type'));

      // Check if response is actually JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text();
        console.error('Non-JSON response received:', textResponse);
        toast.error('Server returned an invalid response format');
        return;
      }

      const result = await response.json();
      console.log('Response result:', result);

      if (!response.ok) {
        console.error('Sign up failed:', result.error);
        toast.error(result.error || 'Sign up failed');
        return;
      }

      if (result.success) {
        console.log('Sign up successful!');
        setSuccess(true);
        toast.success('🎉 Account created successfully! Welcome to Quick USDT!');
      } else {
        console.error('Unexpected response format:', result);
        toast.error('Unexpected error occurred');
      }
    } catch (error) {
      console.error('Full error object:', error);
      
      if (error instanceof Error) {
        console.error('Error message:', error.message);
        console.error('Error name:', error.name);
        
        if (error.message.includes('Failed to fetch')) {
          toast.error('Unable to connect to server. Please check your internet connection.');
        } else if (error.message.includes('Unexpected token')) {
          toast.error('Server returned HTML instead of JSON. Check if the API endpoint exists.');
        } else {
          toast.error(`Request failed: ${error.message}`);
        }
      } else {
        toast.error('❌ An unexpected error occurred');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4 page-gradient">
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
                  className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full bg-green-500/20"
                >
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </motion.div>
                <h2 className="mb-2 text-2xl font-bold">Account Created!</h2>
                <p className="mb-6 text-muted-foreground">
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
    <div className="flex items-center justify-center min-h-screen p-4 page-gradient">
      <div className="w-full max-w-4xl">
        <div className="grid items-center grid-cols-1 gap-12 lg:grid-cols-2">
          {/* Left Side - Sign Up Form */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="w-full max-w-lg mx-auto lg:mx-0"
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
                  Join USDT Market
                </CardTitle>
                <CardDescription className="text-base">
                  Create your professional trading account in minutes
                </CardDescription>
              </CardHeader>

            <CardContent className="px-10 pb-10 space-y-8">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                <div className="form-group">
                  <Label htmlFor="firstName" className="form-label">
                    First Name
                  </Label>
                  <div className="input-group">
                    <User className="input-icon-left w-5 h-5" />
                    <Input
                      {...register('firstName')}
                      id="firstName"
                      type="text"
                      placeholder="Enter your first name"
                      className="form-input form-input-with-icon peer"
                    />
                  </div>
                  {errors.firstName && (
                    <p className="flex items-center mt-2 text-sm text-destructive">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.firstName.message}
                    </p>
                  )}
                </div>

                <div className="form-group">
                  <Label htmlFor="lastName" className="form-label">
                    Last Name
                  </Label>
                  <div className="input-group">
                    <User className="input-icon-left w-5 h-5" />
                    <Input
                      {...register('lastName')}
                      id="lastName"
                      type="text"
                      placeholder="Enter your last name"
                      className="form-input form-input-with-icon peer"
                    />
                  </div>
                  {errors.lastName && (
                    <p className="flex items-center mt-2 text-sm text-destructive">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.lastName.message}
                    </p>
                  )}
                </div>

                <div className="form-group">
                  <Label htmlFor="email" className="form-label">
                    Email Address
                  </Label>
                  <div className="input-group">
                    <Mail className="input-icon-left w-5 h-5" />
                    <Input
                      {...register('email')}
                      id="email"
                      type="email"
                      placeholder="Enter your email address"
                      className="form-input form-input-with-icon peer"
                    />
                  </div>
                  {errors.email && (
                    <p className="flex items-center mt-2 text-sm text-destructive">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="form-group">
                  <Label htmlFor="password" className="form-label">
                    Password
                  </Label>
                  <div className="input-group">
                    <Lock className="input-icon-left w-5 h-5" />
                    <Input
                      {...register('password')}
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Create a strong password"
                      className="form-input form-input-with-icon-both peer"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="input-icon-right w-5 h-5 hover:text-primary"
                    >
                      {showPassword ? <EyeOff /> : <Eye />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="flex items-center mt-2 text-sm text-destructive">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <div className="form-group">
                  <Label htmlFor="confirmPassword" className="form-label">
                    Confirm Password
                  </Label>
                  <div className="input-group">
                    <Lock className="input-icon-left w-5 h-5" />
                    <Input
                      {...register('confirmPassword')}
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm your password"
                      className="form-input form-input-with-icon-both peer"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="input-icon-right w-5 h-5 hover:text-primary"
                    >
                      {showConfirmPassword ? <EyeOff /> : <Eye />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="flex items-center mt-2 text-sm text-destructive">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                <div className="space-y-5">
                  <div className="flex items-start space-x-3">
                    <Controller
                      name="agreeToTerms"
                      control={control}
                      render={({ field }) => (
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          id="agreeToTerms"
                          className="mt-1"
                        />
                      )}
                    />
                    <Label htmlFor="agreeToTerms" className="text-sm leading-relaxed cursor-pointer text-muted-foreground">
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
                    <p className="text-sm text-destructive">{errors.agreeToTerms.message}</p>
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
                      <div className="w-4 h-4 border-2 border-current rounded-full border-t-transparent animate-spin" />
                      <span>Creating account...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <span>Create Trading Account</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  )}
                </Button>
              </form>

              <div className="space-y-6 text-center">
                <p className="text-muted-foreground">
                  Already have an account?{' '}
                  <Link
                    href="/auth/sign-in"
                    className="font-semibold link-animated"
                  >
                    Sign In
                  </Link>
                </p>
                
                <Link
                  href="/"
                  className="inline-flex items-center justify-center space-x-2 text-sm transition-colors text-muted-foreground hover:text-foreground"
                >
                  <Home className="w-4 h-4" />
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
          className="hidden space-y-8 lg:block"
        >
          <div className="space-y-6">
            <Badge variant="outline" className="px-4 py-2 text-sm font-medium">
              <Users className="w-4 h-4 mr-2" />
              Join 10M+ Global Traders
            </Badge>
            <h1 className="text-5xl font-bold leading-tight">
              Start Your{' '}
              <span className="text-transparent bg-gradient-to-r from-primary via-primary/90 to-primary/70 bg-clip-text">
                Crypto Journey
              </span>{' '}
              Today
            </h1>
            <p className="text-xl leading-relaxed text-muted-foreground">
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
                className="flex items-start p-4 space-x-4 border rounded-xl bg-card/30 backdrop-blur border-border/50"
              >
                <div className="flex items-center justify-center flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="mb-1 font-semibold text-foreground">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="p-6 border rounded-xl bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20"
          >
            <h3 className="mb-2 text-lg font-bold text-foreground">🎁 Welcome Bonus</h3>
            <p className="mb-4 text-muted-foreground">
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
