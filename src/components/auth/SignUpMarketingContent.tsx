'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Shield, 
  Clock, 
  Users, 
  TrendingUp, 
  Star,
  CheckCircle,
  DollarSign,
  Lock,
  Globe
} from 'lucide-react';

const FEATURES = [
  {
    icon: Shield,
    title: "Bank-Level Security",
    description: "256-bit SSL encryption and multi-layer security protocols"
  },
  {
    icon: Clock,
    title: "Instant Transactions",
    description: "Lightning-fast USDT transfers with real-time processing"
  },
  {
    icon: Users,
    title: "Trusted Community",
    description: "Join 50,000+ verified traders worldwide"
  },
  {
    icon: TrendingUp,
    title: "Best Exchange Rates",
    description: "Competitive rates updated every 60 seconds"
  }
];

const BENEFITS = [
  "Zero hidden fees on transactions",
  "24/7 customer support in multiple languages",
  "Advanced trading tools and analytics",
  "Mobile app for trading on the go",
  "Instant withdrawal to your bank account",
  "Professional API for advanced traders"
];

const TESTIMONIALS = [
  {
    name: "Sarah Chen",
    role: "Day Trader",
    content: "The platform's speed and reliability have transformed my trading experience. Highly recommended!",
    rating: 5
  },
  {
    name: "Ahmed Hassan",
    role: "Crypto Investor",
    content: "Excellent security features and customer service. I've been trading here for 2 years without any issues.",
    rating: 5
  },
  {
    name: "Maria Rodriguez",
    role: "Business Owner",
    content: "Perfect for my business needs. Fast transactions and competitive rates every time.",
    rating: 5
  }
];

export default function SignUpMarketingContent() {
  return (
    <div className="w-full max-w-xl mx-auto space-y-12">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        className="space-y-6 text-center"
      >
        <div className="space-y-4">
          <h1 className="text-4xl font-bold leading-tight lg:text-5xl">
            Start Your{' '}
            <span className="text-transparent bg-gradient-to-r from-primary via-primary/90 to-primary/70 bg-clip-text">
              Professional
            </span>
            {' '}Trading Journey
          </h1>
          <p className="text-xl leading-relaxed text-muted-foreground">
            Join the world's most trusted USDT marketplace and trade with confidence, security, and speed.
          </p>
        </div>

        <div className="flex items-center justify-center space-x-8 text-sm text-muted-foreground">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span>Free to Join</span>
          </div>
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span>Instant Verification</span>
          </div>
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span>No Hidden Fees</span>
          </div>
        </div>
      </motion.div>

     
      {/* Key Features */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="space-y-6"
      >
        <h2 className="text-2xl font-bold text-center">Why Choose Our Platform?</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {FEATURES.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
              className="p-4 transition-colors border rounded-xl bg-card border-border hover:border-primary/50"
            >
              <div className="flex items-start space-x-3">
                <div className="flex items-center justify-center flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="mb-1 font-semibold">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Benefits List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="space-y-6"
      >
        <h2 className="text-2xl font-bold text-center">What You Get</h2>
        <div className="space-y-3">
          {BENEFITS.map((benefit, index) => (
            <motion.div
              key={benefit}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.7 + index * 0.1 }}
              className="flex items-center space-x-3"
            >
              <CheckCircle className="flex-shrink-0 w-5 h-5 text-green-500" />
              <span className="text-sm">{benefit}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Testimonials */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.8 }}
        className="space-y-6"
      >
        <h2 className="text-2xl font-bold text-center">Trusted by Traders Worldwide</h2>
        <div className="space-y-4">
          {TESTIMONIALS.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.9 + index * 0.1 }}
              className="p-4 border rounded-xl bg-card border-border"
            >
              <div className="flex items-center mb-2 space-x-1">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <p className="mb-3 text-sm italic">"{testimonial.content}"</p>
              <div className="text-xs text-muted-foreground">
                <span className="font-medium">{testimonial.name}</span> • {testimonial.role}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Security Badge */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1.0 }}
        className="space-y-4 text-center"
      >
        <div className="inline-flex items-center px-6 py-4 space-x-8 border rounded-2xl bg-gradient-to-r from-green-500/5 to-green-500/10 border-green-500/20">
          <div className="flex items-center space-x-2">
            <Lock className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium">SSL Secured</span>
          </div>
          <div className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium">GDPR Compliant</span>
          </div>
          <div className="flex items-center space-x-2">
            <Globe className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium">Global Coverage</span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Your data is protected by industry-leading security measures
        </p>
      </motion.div>
    </div>
  );
}
