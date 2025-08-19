"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Eye, 
  EyeOff, 
  Mail, 
  Lock, 
  User, 
  Shield, 
  Github, 
  Chrome,
  Smartphone,
  CheckCircle,
  AlertCircle,
  Star,
  TrendingUp,
  BarChart3,
  Globe,
  Zap
} from "lucide-react";
import { toast } from "sonner";

const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  rememberMe: z.boolean().optional(),
});

const signUpSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
  agreeToTerms: z.boolean().refine(val => val === true, "You must agree to the terms"),
  enableNotifications: z.boolean().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type SignInForm = z.infer<typeof signInSchema>;
type SignUpForm = z.infer<typeof signUpSchema>;

export function AuthForm() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [enableNotifications, setEnableNotifications] = useState(true);

  const signInForm = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "", rememberMe: false }
  });

  const signUpForm = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { 
      name: "", 
      email: "", 
      password: "", 
      confirmPassword: "",
      agreeToTerms: false,
      enableNotifications: true
    }
  });

  const currentForm = isSignUp ? signUpForm : signInForm;

  const onSubmit = async (data: SignInForm | SignUpForm) => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    toast.success(isSignUp ? "Account created successfully!" : "Welcome back!");
    setIsLoading(false);
    currentForm.reset();
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    signInForm.reset();
    signUpForm.reset();
    setRememberMe(false);
    setAgreeToTerms(false);
    setEnableNotifications(true);
  };

  const features = [
    { icon: TrendingUp, text: "Real-time Trading", desc: "Live market data & instant execution" },
    { icon: Shield, text: "Bank-level Security", desc: "256-bit encryption & 2FA protection" },
    { icon: BarChart3, text: "Advanced Analytics", desc: "Professional trading tools & charts" },
    { icon: Globe, text: "Global Markets", desc: "Access worldwide USDT exchanges" }
  ];

  const stats = [
    { value: "$2.5B+", label: "Trading Volume" },
    { value: "100K+", label: "Active Traders" },
    { value: "99.9%", label: "Uptime" },
    { value: "150+", label: "Countries" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black flex items-center justify-center p-4">
      <div className="w-full max-w-7xl grid lg:grid-cols-2 gap-12 items-center">
        
        {/* Left Side - Marketing Content */}
        <motion.div 
          className="hidden lg:block space-y-8 px-8"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h1 className="text-5xl font-bold text-white leading-tight">
                Trade USDT with
                <span className="bg-gradient-to-r from-[#F0B90B] to-[#F8D331] bg-clip-text text-transparent block">
                  Professional Excellence
                </span>
              </h1>
              <p className="text-xl text-gray-300 mt-4">
                Join thousands of traders in the most secure and efficient USDT marketplace powered by Binance-grade technology
              </p>
            </motion.div>

            <motion.div 
              className="grid grid-cols-2 gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  className="p-4 bg-white/5 rounded-lg backdrop-blur-sm border border-white/10"
                  whileHover={{ scale: 1.02, backgroundColor: "rgba(255,255,255,0.08)" }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <feature.icon className="h-6 w-6 text-[#F0B90B] mb-2" />
                  <h3 className="text-white font-semibold text-sm">{feature.text}</h3>
                  <p className="text-gray-400 text-xs mt-1">{feature.desc}</p>
                </motion.div>
              ))}
            </motion.div>

            <motion.div
              className="bg-gradient-to-r from-[#F0B90B]/20 to-[#F8D331]/20 rounded-xl p-6 border border-[#F0B90B]/30"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 }}
            >
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex -space-x-2">
                  {[1,2,3].map((i) => (
                    <div key={i} className="w-10 h-10 rounded-full bg-gradient-to-r from-[#F0B90B] to-[#F8D331] border-2 border-white/20 flex items-center justify-center">
                      <Star className="h-5 w-5 text-black" />
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-white font-semibold">Trusted by Traders Worldwide</p>
                  <p className="text-gray-400 text-sm">Join our growing community</p>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <p className="text-xl font-bold text-[#F0B90B]">{stat.value}</p>
                    <p className="text-gray-400 text-xs">{stat.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              className="flex items-center space-x-4 text-sm text-gray-400"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <div className="flex items-center space-x-1">
                <CheckCircle className="h-4 w-4 text-[#F0B90B]" />
                <span>SSL Secured</span>
              </div>
              <div className="flex items-center space-x-1">
                <Shield className="h-4 w-4 text-[#F0B90B]" />
                <span>GDPR Compliant</span>
              </div>
              <div className="flex items-center space-x-1">
                <Zap className="h-4 w-4 text-[#F0B90B]" />
                <span>99.9% Uptime</span>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Right Side - Auth Form */}
        <motion.div 
          className="w-full max-w-xl mx-auto"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Card className="bg-slate-900/60 backdrop-blur-xl border-slate-700/50 shadow-2xl">
            <CardHeader className="text-center pb-8">
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="relative mb-6">
                  <div className="w-20 h-20 mx-auto bg-gradient-to-br from-[#F0B90B]/20 to-[#F8D331]/20 rounded-2xl flex items-center justify-center border border-[#F0B90B]/30">
                    <Shield className="h-10 w-10 text-[#F0B90B]" />
                  </div>
                  <div className="absolute -top-1 -right-8 w-6 h-6 bg-[#F0B90B] rounded-full flex items-center justify-center">
                    <CheckCircle className="h-4 w-4 text-black" />
                  </div>
                </div>
                <CardTitle className="text-2xl font-bold text-white">
                  {isSignUp ? "Join USDT Market" : "Welcome Back"}
                </CardTitle>
                <CardDescription className="mt-2 text-gray-300">
                  {isSignUp 
                    ? "Start your professional trading journey today"
                    : "Access your trading dashboard securely"
                  }
                </CardDescription>
              </motion.div>
            </CardHeader>

            <CardContent className="space-y-8 px-8 pb-8">
              
              {/* Social Login Options */}
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <Button 
                    variant="outline" 
                    className="bg-slate-800/50 border-slate-600/50 text-white hover:bg-slate-700/50 hover:border-[#F0B90B]/50 h-14 text-base font-medium"
                  >
                    <Github className="h-5 w-5 mr-2" />
                    GitHub
                  </Button>
                  <Button 
                    variant="outline" 
                    className="bg-slate-800/50 border-slate-600/50 text-white hover:bg-slate-700/50 hover:border-[#F0B90B]/50 h-14 text-base font-medium"
                  >
                    <Chrome className="h-5 w-5 mr-2" />
                    Google
                  </Button>
                </div>
                
                <div className="relative">
                  <Separator className="bg-slate-700/50" />
                  <div className="absolute inset-0 flex justify-center">
                    <span className="bg-slate-900 px-4 text-sm text-gray-400">or continue with email</span>
                  </div>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.form
                  key={isSignUp ? "signup" : "signin"}
                  initial={{ opacity: 0, x: isSignUp ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: isSignUp ? -20 : 20 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={currentForm.handleSubmit(onSubmit)}
                  className="space-y-6"
                >
                  {isSignUp && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-3"
                    >
                      <Label htmlFor="name" className="text-gray-300 font-medium text-base">Full Name</Label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <Input
                          id="name"
                          placeholder="Enter your full name"
                          className="pl-12 h-16 text-base bg-slate-800/50 border-slate-600/50 text-white placeholder-gray-500 focus:border-[#F0B90B]/50 focus:ring-2 focus:ring-[#F0B90B]/20 rounded-xl"
                          {...signUpForm.register("name")}
                        />
                      </div>
                      {signUpForm.formState.errors.name && (
                        <motion.p 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-red-400 text-sm flex items-center"
                        >
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {signUpForm.formState.errors.name.message}
                        </motion.p>
                      )}
                    </motion.div>
                  )}

                  <div className="space-y-3">
                    <Label htmlFor="email" className="text-gray-300 font-medium text-base">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                        className="pl-12 h-16 text-base bg-slate-800/50 border-slate-600/50 text-white placeholder-gray-500 focus:border-[#F0B90B]/50 focus:ring-2 focus:ring-[#F0B90B]/20 rounded-xl"
                        {...(isSignUp ? signUpForm.register("email") : signInForm.register("email"))}
                      />
                    </div>
                    {currentForm.formState.errors.email && (
                      <motion.p 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-red-400 text-sm flex items-center"
                      >
                        <AlertCircle className="h-4 w-4 mr-1" />
                        {currentForm.formState.errors.email.message}
                      </motion.p>
                    )}
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="password" className="text-gray-300 font-medium text-base">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        className="pl-12 pr-12 h-16 text-base bg-slate-800/50 border-slate-600/50 text-white placeholder-gray-500 focus:border-[#F0B90B]/50 focus:ring-2 focus:ring-[#F0B90B]/20 rounded-xl"
                        {...(isSignUp ? signUpForm.register("password") : signInForm.register("password"))}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#F0B90B] transition-colors"
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                    {currentForm.formState.errors.password && (
                      <motion.p 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-red-400 text-sm flex items-center"
                      >
                        <AlertCircle className="h-4 w-4 mr-1" />
                        {currentForm.formState.errors.password.message}
                      </motion.p>
                    )}
                  </div>

                  {isSignUp && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3, delay: 0.1 }}
                      className="space-y-3"
                    >
                      <Label htmlFor="confirmPassword" className="text-gray-300 font-medium text-base">Confirm Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <Input
                          id="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="Confirm your password"
                          className="pl-12 pr-12 h-16 text-base bg-slate-800/50 border-slate-600/50 text-white placeholder-gray-500 focus:border-[#F0B90B]/50 focus:ring-2 focus:ring-[#F0B90B]/20 rounded-xl"
                          {...signUpForm.register("confirmPassword")}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#F0B90B] transition-colors"
                        >
                          {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                      {signUpForm.formState.errors.confirmPassword && (
                        <motion.p 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-red-400 text-sm flex items-center"
                        >
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {signUpForm.formState.errors.confirmPassword.message}
                        </motion.p>
                      )}
                    </motion.div>
                  )}

                  {/* Options & Settings */}
                  <div className="space-y-5">
                    
                    {/* Remember Me / Terms Agreement */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Checkbox 
                          id={isSignUp ? "agreeToTerms" : "rememberMe"}
                          checked={isSignUp ? agreeToTerms : rememberMe}
                          onCheckedChange={(checked) => isSignUp ? setAgreeToTerms(checked === true) : setRememberMe(checked === true)}
                          className="border-slate-600 data-[state=checked]:bg-[#F0B90B] data-[state=checked]:border-[#F0B90B] data-[state=checked]:text-black"
                        />
                        <Label 
                          htmlFor={isSignUp ? "agreeToTerms" : "rememberMe"} 
                          className="text-gray-300 text-sm cursor-pointer"
                        >
                          {isSignUp ? "I agree to the Terms of Service & Privacy Policy" : "Remember me for 30 days"}
                        </Label>
                      </div>
                      
                      {!isSignUp && (
                        <button
                          type="button"
                          className="text-[#F0B90B] hover:text-[#F8D331] text-sm font-medium transition-colors"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>

                    {/* Notifications Toggle (Sign Up Only) */}
                    {isSignUp && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex items-center justify-between p-4 bg-slate-800/30 rounded-xl border border-slate-700/50"
                      >
                        <div className="flex items-center space-x-3">
                          <Smartphone className="h-5 w-5 text-[#F0B90B]" />
                          <div>
                            <Label className="text-gray-300 font-medium">Push Notifications</Label>
                            <p className="text-gray-500 text-xs">Get alerts for price changes and trades</p>
                          </div>
                        </div>
                        <Switch 
                          checked={enableNotifications}
                          onCheckedChange={setEnableNotifications}
                          className="data-[state=checked]:bg-[#F0B90B]"
                        />
                      </motion.div>
                    )}

                    {isSignUp && signUpForm.formState.errors.agreeToTerms && (
                      <motion.p 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-red-400 text-sm flex items-center"
                      >
                        <AlertCircle className="h-4 w-4 mr-1" />
                        {signUpForm.formState.errors.agreeToTerms.message}
                      </motion.p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-16 bg-gradient-to-r from-[#F0B90B] to-[#F8D331] hover:from-[#E6A500] hover:to-[#F0B90B] text-black font-bold text-lg rounded-xl transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg hover:shadow-xl"
                    disabled={isLoading || (isSignUp && !agreeToTerms)}
                  >
                    {isLoading ? (
                      <div className="flex items-center space-x-2">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                        />
                        <span>Processing...</span>
                      </div>
                    ) : (
                      isSignUp ? "Create Trading Account" : "Sign In to Dashboard"
                    )}
                  </Button>

                  <div className="text-center pt-6">
                    <Separator className="bg-slate-700/50 mb-6" />
                    <p className="text-gray-400 text-base">
                      {isSignUp ? "Already have an account?" : "New to USDT Market?"}
                      <button
                        type="button"
                        onClick={toggleMode}
                        className="ml-2 text-[#F0B90B] hover:text-[#F8D331] font-semibold transition-colors"
                      >
                        {isSignUp ? "Sign In" : "Create Account"}
                      </button>
                    </p>
                    
                    {!isSignUp && (
                      <div className="flex items-center justify-center space-x-4 text-xs text-gray-500 mt-4">
                        <span>Secure Login</span>
                        <div className="w-1 h-1 bg-gray-500 rounded-full" />
                        <span>256-bit Encryption</span>
                        <div className="w-1 h-1 bg-gray-500 rounded-full" />
                        <span>GDPR Compliant</span>
                      </div>
                    )}
                  </div>
                </motion.form>
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
