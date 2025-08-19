"use client";

import { motion } from "framer-motion";
import { Shield, Zap, Globe, Users, Trophy, Heart, User } from "lucide-react";

export default function AboutPage() {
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
      <section className="relative py-24 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent"></div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative max-w-6xl mx-auto text-center"
        >
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold mb-8 gradient-text"
          >
            About Our Platform
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg md:text-xl lg:text-2xl text-muted-foreground max-w-4xl mx-auto leading-relaxed"
          >
            A next-generation digital asset trading platform engineered for institutional reliability, 
            delivering professional-grade infrastructure for modern USDT trading.
          </motion.p>
        </motion.div>
      </section>

      {/* Mission Section */}
      <section className="py-20 bg-card/30">
        <div className="max-w-6xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-6 gradient-text">
              Our Mission
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              To democratize access to professional-grade cryptocurrency trading infrastructure 
              while maintaining the highest standards of security and reliability.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {[
              {
                icon: Shield,
                title: "Security First",
                description: "Bank-grade encryption and multi-layer security protocols protect every transaction and user interaction."
              },
              {
                icon: Zap,
                title: "Lightning Fast",
                description: "Advanced matching engine and optimized infrastructure deliver sub-second execution times for all trades."
              },
              {
                icon: Globe,
                title: "Global Access",
                description: "24/7 worldwide accessibility with localized support and compliance across multiple jurisdictions."
              }
            ].map((item, index) => {
              const IconComponent = item.icon;
              return (
                <motion.div
                  key={item.title}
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
                    <h3 className="text-xl font-bold mb-4 gradient-text">{item.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-6 gradient-text">
              Why Choose Our Platform
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Features that make us the preferred choice for professional USDT trading
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {[
              {
                title: "Maximum Security",
                description: "Bank-level encryption and multi-layer security protocols protect every transaction",
                icon: Shield
              },
              {
                title: "Community Driven",
                description: "Built by traders, for traders - your feedback shapes our platform",
                icon: Users
              },
              {
                title: "Industry Leading",
                description: "Award-winning platform trusted by thousands of active traders",
                icon: Trophy
              },
              {
                title: "Lightning Performance",
                description: "Execute trades in milliseconds with our optimized matching engine",
                icon: Zap
              },
              {
                title: "Global Connectivity",
                description: "Connect with verified traders worldwide with 24/7 availability",
                icon: Globe
              },
              {
                title: "Customer First",
                description: "Dedicated support team and customer success specialists always available",
                icon: Heart
              }
            ].map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  variants={itemVariants}
                  whileHover={{ 
                    scale: 1.05, 
                    y: -8,
                    transition: { duration: 0.3 }
                  }}
                  className="elegant-card p-6 group cursor-pointer relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="relative">
                    <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mb-4 group-hover:bg-primary/30 group-hover:scale-110 transition-all duration-300">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-lg font-bold mb-3 gradient-text">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Vision Section */}
      <section className="py-20 bg-card/30">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-8 gradient-text">
              Our Vision for the Future
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-12">
              We envision a world where digital asset trading is accessible to everyone, 
              where technology bridges traditional finance with the future of money, 
              and where every individual has the opportunity to participate in the global digital economy.
            </p>
            
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid md:grid-cols-2 gap-8"
            >
              <motion.div variants={itemVariants} className="elegant-card p-8 text-left group">
                <div className="relative">
                  <h3 className="text-xl font-bold mb-4 gradient-text">
                    Innovation Drive
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Continuously evolving our platform with cutting-edge technology 
                    to provide the best trading experience globally.
                  </p>
                </div>
              </motion.div>
              
              <motion.div variants={itemVariants} className="elegant-card p-8 text-left group">
                <div className="relative">
                  <h3 className="text-xl font-bold mb-4 gradient-text">
                    Financial Inclusion
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Making digital asset trading accessible to all segments of society, 
                    regardless of technical background or financial status.
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
