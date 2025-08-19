"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Star, Quote } from "lucide-react";
import { testimonialsData } from "@/data/testimonials";

const testimonials = [
  {
    id: 1,
    name: "Sarah Chen",
    role: "Crypto Trader",
    rating: 5,
    content: "The fastest and most secure USDT trading platform I've ever used. The interface is intuitive and the execution speed is incredible.",
    location: "Singapore"
  },
  {
    id: 2,
    name: "Marcus Rodriguez",
    role: "Investment Manager",
    rating: 5,
    content: "Professional-grade tools with bank-level security. Perfect for both beginners and experienced traders. Highly recommended!",
    location: "New York"
  },
  {
    id: 3,
    name: "Aisha Patel",
    role: "DeFi Enthusiast",
    rating: 5,
    content: "The customer support is outstanding and the platform never goes down. I've made over 500 successful trades without any issues.",
    location: "London"
  },
  {
    id: 4,
    name: "Chen Wei",
    role: "Portfolio Manager",
    rating: 5,
    content: "Transparent pricing, instant settlements, and the best rates in the market. This platform has transformed my trading experience.",
    location: "Hong Kong"
  },
  {
    id: 5,
    name: "Elena Volkov",
    role: "Fintech Consultant",
    rating: 5,
    content: "The advanced analytics and real-time data feed are game-changers. Finally, a platform that understands what professional traders need.",
    location: "Dubai"
  },
  {
    id: 6,
    name: "David Kim",
    role: "Algorithmic Trader",
    rating: 5,
    content: "API integration is seamless and the platform handles high-frequency trading with ease. The reliability is unmatched in the industry.",
    location: "Seoul"
  }
];

export function TestimonialsSection() {
  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-background to-muted/10">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 md:mb-16"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">
            Trusted by Thousands of Traders
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto px-4">
            Join a community of professional traders who trust our platform 
            for their USDT trading needs.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="group"
            >
              <Card className="h-full border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-primary/10 to-transparent rounded-bl-full" />
                <Quote className="absolute top-3 right-3 md:top-4 md:right-4 h-4 w-4 md:h-5 md:w-5 text-primary/30" />
                
                <CardContent className="p-4 md:p-6">
                  <div className="flex items-center mb-3 md:mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.5 + index * 0.1 + i * 0.1, type: "spring" }}
                      >
                        <Star className="h-3 w-3 md:h-4 md:w-4 text-yellow-500 fill-current" />
                      </motion.div>
                    ))}
                  </div>
                  
                  <blockquote className="text-foreground/90 mb-4 md:mb-6 leading-relaxed group-hover:text-foreground transition-colors text-sm md:text-base">
                    &ldquo;{testimonial.content}&rdquo;
                  </blockquote>
                  
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 md:h-12 md:w-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all flex-shrink-0">
                      <span className="text-primary font-semibold text-xs md:text-sm">
                        {testimonial.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-foreground group-hover:text-primary transition-colors text-sm md:text-base truncate">
                        {testimonial.name}
                      </div>
                      <div className="text-xs md:text-sm text-muted-foreground truncate">
                        {testimonial.role}
                      </div>
                      <div className="text-xs text-muted-foreground/70 truncate">
                        {testimonial.location}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="text-center mt-8 md:mt-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-2 md:px-4 bg-primary/10 rounded-full">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3 w-3 md:h-4 md:w-4 text-yellow-500 fill-current" />
              ))}
            </div>
            <span className="text-xs md:text-sm font-medium">4.9/5 from 10,000+ reviews</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
