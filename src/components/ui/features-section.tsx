"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Shield, 
  Zap, 
  Globe, 
  BarChart3, 
  Smartphone, 
  HeadphonesIcon,
  Lock,
  TrendingUp
} from "lucide-react";

const features = [
  {
    icon: Shield,
    title: "Bank-Grade Security",
    description: "Multi-signature wallets, cold storage, and advanced encryption protect your assets 24/7.",
    color: "from-blue-500/20 to-blue-600/20"
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Execute trades in milliseconds with our high-performance matching engine.",
    color: "from-yellow-500/20 to-yellow-600/20"
  },
  {
    icon: Globe,
    title: "Global Access",
    description: "Trade from anywhere in the world with our fully compliant international platform.",
    color: "from-green-500/20 to-green-600/20"
  },
  {
    icon: BarChart3,
    title: "Advanced Analytics",
    description: "Professional charting tools and real-time market data for informed trading decisions.",
    color: "from-purple-500/20 to-purple-600/20"
  },
  {
    icon: Smartphone,
    title: "Mobile Trading",
    description: "Full-featured mobile apps for iOS and Android with seamless synchronization.",
    color: "from-pink-500/20 to-pink-600/20"
  },
  {
    icon: HeadphonesIcon,
    title: "24/7 Support",
    description: "Round-the-clock customer support from our team of trading experts.",
    color: "from-indigo-500/20 to-indigo-600/20"
  },
  {
    icon: Lock,
    title: "Regulatory Compliant",
    description: "Fully licensed and regulated, ensuring your trading is secure and legal.",
    color: "from-red-500/20 to-red-600/20"
  },
  {
    icon: TrendingUp,
    title: "Advanced Trading",
    description: "Spot trading, futures, options, and DeFi integration all in one platform.",
    color: "from-cyan-500/20 to-cyan-600/20"
  }
];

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
      duration: 0.5
    }
  }
};

export function FeaturesSection() {
  return (
    <section className="py-24 bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Why Choose Our Platform?
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Experience the most advanced USDT trading platform with enterprise-grade 
            features designed for both beginners and professional traders.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              whileHover={{ 
                y: -5,
                transition: { duration: 0.2 }
              }}
              className="group"
            >
              <Card className="h-full border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
                <CardContent className="p-6 text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ 
                      delay: 0.1 + index * 0.05,
                      type: "spring",
                      stiffness: 200
                    }}
                    className={`w-16 h-16 mx-auto mb-4 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
                  >
                    <feature.icon className="h-8 w-8 text-primary" />
                  </motion.div>
                  
                  <h3 className="font-semibold text-lg mb-3 group-hover:text-primary transition-colors">
                    {feature.title}
                  </h3>
                  
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
