"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/lib/auth/routeGuard";
import { Shield, Users, TrendingUp, Clock } from "lucide-react";
import { featuredTradesData } from "@/data/trades";
import { featuresData } from "@/data/features";

export default function Home() {
  const { user } = useAuth();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-24 px-4 overflow-hidden hero-bg-animated">
        {/* Floating Orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="floating-orb"
              style={{
                left: `${10 + (i * 12)}%`,
                top: `${20 + (i * 8)}%`,
                width: `${60 + (i * 20)}px`,
                height: `${60 + (i * 20)}px`,
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ 
                delay: i * 0.2, 
                duration: 1,
                type: "spring",
                stiffness: 100
              }}
            />
          ))}
        </div>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative max-w-6xl mx-auto text-center z-10"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="mb-8"
          >
            <motion.h1 
              className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <motion.span 
                className="text-shimmer"
                whileInView={{ opacity: [0.8, 1, 0.8] }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                Professional
              </motion.span>{" "}
              <motion.span 
                className="gradient-text-flow"
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                USDT
              </motion.span>
              <br />
              <motion.span 
                className="gradient-text-pulse text-6xl md:text-7xl lg:text-8xl"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 1 }}
              >
                Trading Platform
              </motion.span>
            </motion.h1>
          </motion.div>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="text-lg md:text-xl lg:text-2xl text-muted-foreground max-w-4xl mx-auto leading-relaxed mb-12"
          >
            Experience{" "}
            <motion.span 
              className="gradient-text font-semibold"
              whileHover={{ scale: 1.05 }}
            >
              seamless peer-to-peer
            </motion.span>{" "}
            USDT trading with{" "}
            <motion.span 
              className="text-shimmer font-semibold"
              whileInView={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              institutional-grade security
            </motion.span>
            , lightning-fast execution, and professional-grade tools designed for modern traders.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="flex flex-col sm:flex-row gap-6 justify-center items-center"
          >
            {user ? (
              <>
                <Link href="/ads">
                  <motion.button
                    whileHover={{ 
                      scale: 1.05, 
                      y: -3,
                      boxShadow: "0 20px 40px rgba(240,185,11,0.3)"
                    }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-primary relative overflow-hidden group"
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <motion.span
                      className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"
                      initial={{ x: "-100%" }}
                      whileHover={{ x: "100%" }}
                      transition={{ duration: 0.6 }}
                    />
                    <span className="relative z-10">Browse Marketplace</span>
                  </motion.button>
                </Link>
                <Link href="/create-ad">
                  <motion.button
                    whileHover={{ 
                      scale: 1.05, 
                      y: -3,
                      boxShadow: "0 20px 40px rgba(240,185,11,0.2)"
                    }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-outline relative overflow-hidden group"
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <motion.span
                      className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100"
                      transition={{ duration: 0.3 }}
                    />
                    <span className="relative z-10">Create Ad</span>
                  </motion.button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/auth/sign-in">
                  <motion.button
                    whileHover={{ 
                      scale: 1.05, 
                      y: -3,
                      boxShadow: "0 20px 40px rgba(240,185,11,0.3)"
                    }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-primary relative overflow-hidden group"
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <motion.span
                      className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"
                      initial={{ x: "-100%" }}
                      whileHover={{ x: "100%" }}
                      transition={{ duration: 0.6 }}
                    />
                    <span className="relative z-10">Access Trading Platform</span>
                  </motion.button>
                </Link>
                <Link href="/about">
                  <motion.button
                    whileHover={{ 
                      scale: 1.05, 
                      y: -3,
                      boxShadow: "0 20px 40px rgba(240,185,11,0.2)"
                    }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-outline relative overflow-hidden group"
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <motion.span
                      className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100"
                      transition={{ duration: 0.3 }}
                    />
                    <span className="relative z-10">Learn More</span>
                  </motion.button>
                </Link>
              </>
            )}
          </motion.div>
        </motion.div>

        {/* Floating Action Indicator - Moved below buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="text-primary/60"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </motion.div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <motion.section 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="py-20 bg-card/30 relative overflow-hidden"
      >
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent"></div>
        
        <div className="max-w-6xl mx-auto px-4 relative z-10">
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {[
              { label: "Active Traders", value: "10,000+", icon: Users, color: "from-blue-500 to-purple-500" },
              { label: "Total Volume", value: "$50M+", icon: TrendingUp, color: "from-green-500 to-emerald-500" },
              { label: "Avg Response", value: "< 30s", icon: Clock, color: "from-orange-500 to-red-500" }
            ].map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  variants={itemVariants}
                  whileHover={{ 
                    scale: 1.08, 
                    y: -10,
                    rotateY: 5,
                    transition: { type: "spring", stiffness: 300 }
                  }}
                  className="elegant-card text-center p-8 group cursor-pointer relative overflow-hidden"
                >
                  {/* Animated background gradient */}
                  <motion.div
                    className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-10`}
                    initial={false}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ duration: 0.4 }}
                  />
                  
                  {/* Floating particles */}
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-1 h-1 bg-primary/30 rounded-full"
                      style={{
                        left: `${20 + i * 30}%`,
                        top: `${30 + i * 20}%`,
                      }}
                      animate={{
                        y: [-5, -15, -5],
                        opacity: [0.3, 0.7, 0.3],
                      }}
                      transition={{
                        duration: 2 + i * 0.5,
                        repeat: Infinity,
                        delay: i * 0.2,
                      }}
                    />
                  ))}

                  <motion.div 
                    className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-primary/30 relative"
                    whileHover={{ 
                      scale: 1.2, 
                      rotate: 360,
                      boxShadow: "0 0 30px rgba(240,185,11,0.4)"
                    }}
                    transition={{ duration: 0.6, type: "spring" }}
                  >
                    <IconComponent className="h-10 w-10 text-primary" />
                    
                    {/* Pulse ring */}
                    <motion.div
                      className="absolute inset-0 rounded-full border-2 border-primary/50"
                      animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  </motion.div>

                  <motion.h3 
                    className="text-4xl font-bold gradient-text-flow mb-3"
                    whileHover={{ scale: 1.1 }}
                    transition={{ type: "spring", stiffness: 400 }}
                  >
                    {stat.value}
                  </motion.h3>
                  
                  <motion.p 
                    className="text-muted-foreground font-medium"
                    whileHover={{ y: -2, color: "hsl(var(--primary))" }}
                    transition={{ duration: 0.2 }}
                  >
                    {stat.label}
                  </motion.p>

                  {/* Corner decoration */}
                  <motion.div
                    className="absolute top-4 right-4 w-2 h-2 bg-primary/20 rounded-full"
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ duration: 3, repeat: Infinity, delay: index * 0.5 }}
                  />
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </motion.section>

      {/* Featured Trades Section */}
      <section className="py-24 relative overflow-hidden">
        {/* Animated background */}
        <motion.div
          className="absolute inset-0 opacity-30"
          animate={{
            background: [
              "radial-gradient(circle at 0% 0%, hsl(var(--binance-gold))/10 0%, transparent 50%)",
              "radial-gradient(circle at 100% 100%, hsl(var(--binance-gold))/15 0%, transparent 50%)",
              "radial-gradient(circle at 0% 100%, hsl(var(--binance-gold))/10 0%, transparent 50%)",
              "radial-gradient(circle at 100% 0%, hsl(var(--binance-gold))/15 0%, transparent 50%)",
            ]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        />

        <div className="max-w-6xl mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <motion.h2 
              className="text-4xl md:text-6xl font-bold mb-8"
              whileInView={{ scale: [0.9, 1.02, 1] }}
              transition={{ duration: 1 }}
            >
              <span className="gradient-text-pulse">Premium Trading</span>
              <br />
              <span className="gradient-text-flow">Opportunities</span>
            </motion.h2>
            
            <motion.p 
              className="text-lg md:text-xl text-muted-foreground max-w-4xl mx-auto leading-relaxed"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              Access curated{" "}
              <motion.span 
                className="gradient-text font-semibold"
                whileHover={{ scale: 1.05 }}
              >
                USDT trading opportunities
              </motion.span>{" "}
              with real-time market data, verified counterparties, and{" "}
              <motion.span 
                className="text-shimmer font-semibold"
                whileInView={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                institutional-grade execution
              </motion.span>{" "}
              infrastructure.
            </motion.p>
          </motion.div>
          
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {featuredTradesData.slice(0, 6).map((trade, index) => (
              <motion.div
                key={trade.id}
                variants={itemVariants}
                whileHover={{ 
                  scale: 1.05, 
                  y: -12,
                  rotateX: 5,
                  transition: { duration: 0.4, type: "spring", stiffness: 300 }
                }}
                className="elegant-card group cursor-pointer relative overflow-hidden"
              >
                {/* Animated gradient overlay */}
                <motion.div 
                  className="absolute inset-0 bg-gradient-to-br from-primary/5 via-primary/10 to-transparent opacity-0 group-hover:opacity-100"
                  initial={false}
                  whileHover={{ scale: 1.1 }}
                  transition={{ duration: 0.4 }}
                />

                {/* Floating indicator */}
                <motion.div
                  className="absolute top-4 right-4 w-3 h-3 bg-green-500 rounded-full"
                  animate={{ 
                    scale: [1, 1.2, 1],
                    boxShadow: [
                      "0 0 0 0 rgba(34, 197, 94, 0.4)",
                      "0 0 0 8px rgba(34, 197, 94, 0)",
                      "0 0 0 0 rgba(34, 197, 94, 0)"
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                />

                <div className="relative p-8 z-10">
                  <div className="flex items-center justify-between mb-6">
                    <motion.h3 
                      className="gradient-text-flow font-bold text-2xl"
                      whileHover={{ scale: 1.05 }}
                    >
                      Trade #{index + 1}
                    </motion.h3>
                    
                    <motion.div 
                      className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center group-hover:bg-primary/30 relative"
                      whileHover={{ 
                        scale: 1.2, 
                        rotate: 360,
                        boxShadow: "0 0 20px rgba(240,185,11,0.4)"
                      }}
                      transition={{ duration: 0.6 }}
                    >
                      <TrendingUp className="h-8 w-8 text-primary" />
                      
                      {/* Pulse effect */}
                      <motion.div
                        className="absolute inset-0 rounded-full bg-primary/20"
                        animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0, 0.5] }}
                        transition={{ duration: 2, repeat: Infinity, delay: index * 0.2 }}
                      />
                    </motion.div>
                  </div>
                  
                  <motion.p 
                    className="text-muted-foreground mb-6 leading-relaxed"
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.2 }}
                  >
                    Premium USDT trading opportunity with{" "}
                    <span className="gradient-text font-semibold">verified counterparty</span>{" "}
                    and competitive rates.
                  </motion.p>
                  
                  <div className="flex items-center justify-between">
                    <motion.span 
                      className="text-primary font-bold text-lg"
                      whileHover={{ scale: 1.1, y: -2 }}
                    >
                      Rate: 1.02
                    </motion.span>
                    <motion.span 
                      className="text-muted-foreground font-medium"
                      whileHover={{ scale: 1.05, color: "hsl(var(--primary))" }}
                    >
                      Available: $10K
                    </motion.span>
                  </div>

                  {/* Progress bar */}
                  <motion.div
                    className="mt-4 h-1 bg-muted rounded-full overflow-hidden"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <motion.div
                      className="h-full bg-gradient-to-r from-primary to-primary/60 rounded-full"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${60 + (index * 8)}%` }}
                      transition={{ delay: index * 0.1 + 0.5, duration: 1, ease: "easeOut" }}
                    />
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 bg-card/30">
        <div className="max-w-6xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-6 gradient-text">
              Why Choose Our Platform?
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Engineered for professionals, designed for everyone. Our platform delivers enterprise-grade 
              security, speed, and reliability for your USDT trading needs.
            </p>
          </motion.div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {featuresData.map((feature, index) => {
              const IconComponent = feature.icon === 'Shield' ? Shield : 
                                   feature.icon === 'Clock' ? Clock :
                                   feature.icon === 'Users' ? Users : TrendingUp;
              
              return (
                <motion.div
                  key={feature.id}
                  variants={itemVariants}
                  whileHover={{ 
                    scale: 1.05, 
                    y: -10,
                    transition: { duration: 0.3 }
                  }}
                  className="elegant-card text-center p-8 group cursor-pointer relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="relative">
                    <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-primary/30 group-hover:scale-110 transition-all duration-300">
                      <IconComponent className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold mb-3 gradient-text">{feature.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent rounded-3xl"></div>
            <div className="relative p-12">
              <h2 className="text-3xl md:text-5xl font-bold mb-6 gradient-text">
                Ready to Elevate Your Trading?
              </h2>
              <p className="text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed">
                Join a community of professional traders who rely on our platform for secure, 
                efficient, and transparent USDT transactions with institutional-grade infrastructure.
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                {user ? (
                  <>
                    <Link href="/marketplace">
                      <motion.button
                        whileHover={{ scale: 1.05, y: -3 }}
                        whileTap={{ scale: 0.95 }}
                        className="btn-primary"
                      >
                        Browse Marketplace
                      </motion.button>
                    </Link>
                    <Link href="/dashboard">
                      <motion.button
                        whileHover={{ scale: 1.05, y: -3 }}
                        whileTap={{ scale: 0.95 }}
                        className="btn-outline"
                      >
                        Go to Dashboard
                      </motion.button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/auth/sign-in">
                      <motion.button
                        whileHover={{ scale: 1.05, y: -3 }}
                        whileTap={{ scale: 0.95 }}
                        className="btn-primary"
                      >
                        Access Platform
                      </motion.button>
                    </Link>
                    <Link href="/about">
                      <motion.button
                        whileHover={{ scale: 1.05, y: -3 }}
                        whileTap={{ scale: 0.95 }}
                        className="btn-outline"
                      >
                        Learn More
                      </motion.button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
