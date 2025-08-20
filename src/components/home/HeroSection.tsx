"use client";

import { motion } from "framer-motion";
import Link from "next/link";

interface HeroSectionProps {
  user: any;
}

export default function HeroSection({ user }: HeroSectionProps) {
  return (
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
  );
}
