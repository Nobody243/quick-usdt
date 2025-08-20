'use client'

import { motion } from 'framer-motion'
import ContactForm from '@/components/contact/ContactForm'
import ContactInfo from '@/components/contact/ContactInfo'

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container px-4 py-12 mx-auto sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <h1 className="mb-6 text-4xl font-bold md:text-5xl lg:text-6xl gradient-text">
            Contact Us
          </h1>
          <p className="max-w-3xl mx-auto text-xl text-muted-foreground">
            Have questions about USDT trading? Need help with your account? 
            Our expert support team is here to assist you every step of the way.
          </p>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 gap-12 mx-auto lg:grid-cols-2 max-w-7xl">
          <ContactForm />
          <ContactInfo />
        </div>
      </div>
    </div>
  )
}
