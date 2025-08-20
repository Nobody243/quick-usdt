'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock,
  Users,
  Globe,
  Shield,
  Zap,
  Star
} from 'lucide-react'

export default function ContactInfo() {
  const contactInfo = [
    {
      icon: Mail,
      title: 'Email',
      value: 'support@usdtmarket.com',
      description: 'Send us an email anytime',
      action: 'mailto:support@usdtmarket.com'
    },
    {
      icon: Phone,
      title: 'Phone',
      value: '+1 (555) 123-4567',
      description: 'Mon-Fri from 8am to 6pm EST',
      action: 'tel:+15551234567'
    },
    {
      icon: MapPin,
      title: 'Office',
      value: '123 Crypto Street',
      description: 'San Francisco, CA 94102',
      action: null
    }
  ]

  const features = [
    {
      icon: Clock,
      title: '24/7 Support',
      description: 'Get help whenever you need it with our round-the-clock customer support team.'
    },
    {
      icon: Users,
      title: 'Expert Team',
      description: 'Our experienced professionals are here to help with all your trading needs.'
    },
    {
      icon: Globe,
      title: 'Global Reach',
      description: 'Serving customers worldwide with localized support in multiple languages.'
    },
    {
      icon: Shield,
      title: 'Secure Platform',
      description: 'Bank-grade security ensures your communications and data are always protected.'
    },
    {
      icon: Zap,
      title: 'Fast Response',
      description: 'Average response time of under 2 hours for all support inquiries.'
    },
    {
      icon: Star,
      title: 'Premium Service',
      description: 'Dedicated account managers for high-volume traders and institutional clients.'
    }
  ]

  return (
    <div className="space-y-8">
      {/* Contact Information */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h2 className="text-2xl font-bold mb-6">Contact Information</h2>
        <div className="space-y-4">
          {contactInfo.map((info, index) => (
            <motion.div
              key={info.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.1 }}
            >
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <info.icon className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">{info.title}</h3>
                      {info.action ? (
                        <a 
                          href={info.action}
                          className="text-primary hover:underline font-medium"
                        >
                          {info.value}
                        </a>
                      ) : (
                        <p className="font-medium">{info.value}</p>
                      )}
                      <p className="text-sm text-muted-foreground mt-1">
                        {info.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Features Grid */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h2 className="text-2xl font-bold mb-6">Why Choose Our Support</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className="text-center p-6 rounded-xl bg-card/50 backdrop-blur border border-border/50 hover:bg-card/70 transition-all duration-300"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Response Time Badge */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="text-center p-6 bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl border border-primary/20"
      >
        <Badge variant="outline" className="mb-4 text-primary border-primary/30">
          <Clock className="w-3 h-3 mr-1" />
          Average Response Time: 2 Hours
        </Badge>
        <h3 className="text-lg font-semibold mb-2">Fast & Reliable Support</h3>
        <p className="text-muted-foreground">
          Our dedicated support team is committed to resolving your inquiries quickly and efficiently.
        </p>
      </motion.div>
    </div>
  )
}
