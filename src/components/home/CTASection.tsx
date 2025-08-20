"use client";

import { motion } from "framer-motion";
import Link from "next/link";

interface CTASectionProps {
  user: any;
}

export default function CTASection({ user }: CTASectionProps) {
  return (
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
  );
}
