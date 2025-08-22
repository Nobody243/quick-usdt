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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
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

  const form = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '', rememberMe: false }
  });

  const onSubmit = async (data: SignInForm): Promise<void> => {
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

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);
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

      console.log('API Response:', result);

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
      console.error('Full error object:', error);
      
      if (error instanceof Error) {
        console.error('Error message:', error.message);
        console.error('Error name:', error.name);
        
        if (error.message.includes('Unexpected token')) {
          toast.error('Server returned HTML instead of JSON. Check if the API endpoint exists.');
        } else {
          toast.error(`Request failed: ${error.message}`);
        }
      } else {
        toast.error('An unexpected error occurred');
      }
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
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
              >
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="form-group">
                      <FormLabel className="form-label">Email Address</FormLabel>
                      <FormControl>
                        <div className="input-group">
                          <Mail className="w-5 h-5 input-icon-left" />
                          <Input
                            {...field}
                            type="email"
                            placeholder="Enter your email address"
                            className="form-input form-input-with-icon peer"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7, duration: 0.5 }}
              >
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem className="form-group">
                      <FormLabel className="form-label">Password</FormLabel>
                      <FormControl>
                        <div className="input-group">
                          <Lock className="w-5 h-5 input-icon-left" />
                          <Input
                            {...field}
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Enter your password"
                            className="form-input form-input-with-icon-both peer"
                          />
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="w-5 h-5 input-icon-right hover:text-primary"
                          >
                            {showPassword ? <EyeOff /> : <Eye />}
                          </motion.button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.5 }}
                className="flex items-center justify-between pt-2"
              >
                <FormField
                  control={form.control}
                  name="rememberMe"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-3">
                      <FormControl>
                        <Checkbox 
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          className="mt-0.5" 
                        />
                      </FormControl>
                      <FormLabel className="text-sm leading-none cursor-pointer text-muted-foreground !mb-0">
                        Remember me
                      </FormLabel>
                    </FormItem>
                  )}
                />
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
          </Form>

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
