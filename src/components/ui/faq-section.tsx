"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronDown, HelpCircle, Sparkles } from "lucide-react";

const faqs = [
  {
    id: 1,
    question: "How secure is the USDT trading platform?",
    answer: "Our platform uses bank-grade security measures including multi-signature wallets, cold storage for 95% of funds, advanced encryption, and regular security audits. We're fully compliant with international regulations and maintain insurance coverage for digital assets."
  },
  {
    id: 2,
    question: "What are the trading fees?",
    answer: "We offer competitive trading fees starting from 0.1% for makers and 0.2% for takers. Volume-based discounts are available for high-frequency traders. There are no hidden fees, and all costs are transparent and displayed before order execution."
  },
  {
    id: 3,
    question: "How fast are withdrawals and deposits?",
    answer: "USDT deposits are confirmed within 1-3 network confirmations (typically 2-10 minutes). Withdrawals are processed instantly for verified accounts with a daily limit. Bank transfers take 1-3 business days depending on your location."
  },
  {
    id: 4,
    question: "Do you support mobile trading?",
    answer: "Yes! We have fully-featured mobile apps for iOS and Android with all desktop functionality. Real-time notifications, advanced charting, and seamless synchronization across all devices are included."
  },
  {
    id: 5,
    question: "What customer support is available?",
    answer: "We provide 24/7 customer support through live chat, email, and phone. Our multilingual support team includes trading experts who can assist with technical analysis, platform features, and account management."
  },
  {
    id: 6,
    question: "Are there any geographical restrictions?",
    answer: "Our platform is available in 180+ countries. We comply with local regulations and may restrict access in certain jurisdictions. KYC verification is required for all users to ensure compliance and security."
  }
];

export function FAQSection() {
  const [openItems, setOpenItems] = useState<number[]>([]);
  const [hoveredItem, setHoveredItem] = useState<number | null>(null);

  const toggleItem = (id: number) => {
    setOpenItems(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  return (
    <section className="py-24 bg-gradient-to-b from-muted/10 to-background relative overflow-hidden">
      {/* Animated Background Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-primary/20 rounded-full"
            initial={{
              x: Math.random() * 1200,
              y: Math.random() * 800,
            }}
            animate={{
              x: Math.random() * 1200,
              y: Math.random() * 800,
            }}
            transition={{
              duration: 10 + Math.random() * 20,
              repeat: Infinity,
              repeatType: "reverse",
              ease: "linear",
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <motion.div 
            className="inline-flex items-center gap-3 mb-4"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 400 }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            >
              <HelpCircle className="h-8 w-8 text-primary" />
            </motion.div>
            <h2 className="text-3xl md:text-4xl font-bold gradient-text">
              Frequently Asked Questions
            </h2>
            <motion.div
              animate={{ 
                scale: [1, 1.2, 1],
                rotate: [0, 180, 360] 
              }}
              transition={{ 
                duration: 4, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
            >
              <Sparkles className="h-6 w-6 text-primary" />
            </motion.div>
          </motion.div>
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed"
          >
            Get answers to the most common questions about our <span className="gradient-text font-semibold">premium USDT trading platform</span>.
          </motion.p>
        </motion.div>

        <div className="max-w-4xl mx-auto space-y-6">
          {faqs.map((faq, index) => (
            <motion.div
              key={faq.id}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ 
                duration: 0.6, 
                delay: index * 0.1,
                type: "spring",
                stiffness: 100
              }}
              onHoverStart={() => setHoveredItem(faq.id)}
              onHoverEnd={() => setHoveredItem(null)}
            >
              <motion.div
                whileHover={{ 
                  scale: 1.02,
                  y: -5,
                  transition: { duration: 0.3, type: "spring", stiffness: 400 }
                }}
                whileTap={{ scale: 0.98 }}
              >
                <Card className="border-border/50 hover:border-primary/70 transition-all duration-500 relative overflow-hidden group">
                  {/* Animated gradient overlay */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 opacity-0 group-hover:opacity-100"
                    initial={{ x: "-100%" }}
                    whileHover={{ x: "100%" }}
                    transition={{ duration: 1, ease: "easeInOut" }}
                  />
                  
                  {/* Animated border glow */}
                  <motion.div
                    className="absolute inset-0 rounded-lg"
                    style={{
                      background: hoveredItem === faq.id 
                        ? "linear-gradient(90deg, transparent, rgba(240,185,11,0.3), transparent)"
                        : "transparent",
                    }}
                    animate={{
                      backgroundPosition: hoveredItem === faq.id ? ["0% 50%", "100% 50%"] : "0% 50%"
                    }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  />

                  <CardHeader 
                    className="cursor-pointer select-none relative z-10"
                    onClick={() => toggleItem(faq.id)}
                  >
                    <CardTitle className="flex items-center justify-between text-left group">
                      <motion.span 
                        className="text-lg font-semibold pr-4 group-hover:gradient-text transition-all duration-300"
                        whileHover={{ x: 5 }}
                      >
                        {faq.question}
                      </motion.span>
                      <motion.div
                        animate={{ 
                          rotate: openItems.includes(faq.id) ? 180 : 0,
                          scale: hoveredItem === faq.id ? 1.1 : 1
                        }}
                        transition={{ 
                          duration: 0.3, 
                          ease: "easeInOut",
                          type: "spring",
                          stiffness: 200
                        }}
                        whileHover={{ rotate: 15 }}
                      >
                        <ChevronDown className="h-6 w-6 text-primary flex-shrink-0" />
                      </motion.div>
                    </CardTitle>
                  </CardHeader>
                  
                  <AnimatePresence>
                    {openItems.includes(faq.id) && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ 
                          duration: 0.5, 
                          ease: [0.04, 0.62, 0.23, 0.98]
                        }}
                        className="overflow-hidden"
                      >
                        <CardContent className="pt-0 pb-8 relative z-10">
                          <motion.div
                            initial={{ y: -20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -20, opacity: 0 }}
                            transition={{ duration: 0.4, delay: 0.1 }}
                            className="relative"
                          >
                            {/* Decorative accent line */}
                            <motion.div
                              className="w-full h-0.5 bg-gradient-to-r from-transparent via-primary/50 to-transparent mb-4"
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              transition={{ duration: 0.6, delay: 0.2 }}
                            />
                            <motion.p
                              className="text-muted-foreground leading-relaxed"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ duration: 0.6, delay: 0.3 }}
                            >
                              {faq.answer}
                            </motion.p>
                          </motion.div>
                        </CardContent>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              </motion.div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="text-center mt-16"
        >
          <motion.p 
            className="text-muted-foreground mb-6 text-lg"
            whileInView={{ opacity: [0.5, 1, 0.8, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Still have questions? Our <span className="gradient-text font-semibold">expert support team</span> is here to help.
          </motion.p>
          <motion.div
            whileHover={{ 
              scale: 1.05,
              y: -3,
              boxShadow: "0 20px 40px rgba(240,185,11,0.3)"
            }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400 }}
          >
            <motion.button 
              className="px-8 py-4 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-xl font-semibold hover:from-primary/90 hover:to-primary transition-all duration-300 relative overflow-hidden group"
              whileHover={{
                background: "linear-gradient(45deg, hsl(var(--binance-gold)), hsl(var(--binance-gold-light)))"
              }}
            >
              <motion.span
                className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"
                initial={{ x: "-100%" }}
                whileHover={{ x: "100%" }}
                transition={{ duration: 0.6 }}
              />
              <span className="relative z-10">Contact Support</span>
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
