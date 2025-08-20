"use client";

import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import { featuredTradesData } from "@/data/trades";

export default function FeaturedTradesSection() {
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
  );
}
