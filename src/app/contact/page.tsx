'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Mail, 
  Phone, 
  MapPin, 
  Send, 
  CheckCircle, 
  AlertCircle, 
  Clock,
  Users,
  Globe,
  Shield,
  Zap,
  Star
} from 'lucide-react'

const contactSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  company: z.string().optional(),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  category: z.string().min(1, 'Please select a category'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
  urgency: z.enum(['low', 'medium', 'high']),
})

type ContactForm = z.infer<typeof contactSchema>

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')

  const { 
    register, 
    handleSubmit, 
    formState: { errors }, 
    setValue, 
    watch,
    reset 
  } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      company: '',
      subject: '',
      category: '',
      message: '',
      urgency: 'medium'
    }
  })

  const urgency = watch('urgency')

  const onSubmit = async (data: ContactForm) => {
    setIsSubmitting(true)
    setSubmitStatus('idle')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        setSubmitStatus('success')
        reset()
      } else {
        setSubmitStatus('error')
      }
    } catch (error) {
      setSubmitStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const contactInfo = [
    {
      icon: Mail,
      title: 'Email Support',
      details: 'support@quickusdt.com',
      description: 'Get help via email',
      availability: '24/7 Response',
      badge: 'Primary'
    },
    {
      icon: Phone,
      title: 'Phone Support',
      details: '+1 (555) 123-4567',
      description: 'Speak with our team',
      availability: 'Mon-Fri 9AM-6PM EST',
      badge: 'Live'
    },
    {
      icon: MapPin,
      title: 'Global Offices',
      details: 'New York, London, Singapore',
      description: 'Visit our locations',
      availability: 'Business Hours',
      badge: 'Physical'
    }
  ]

  const features = [
    {
      icon: Clock,
      title: 'Fast Response',
      description: 'Average response time under 2 hours'
    },
    {
      icon: Users,
      title: 'Expert Team',
      description: 'Dedicated crypto trading specialists'
    },
    {
      icon: Globe,
      title: 'Global Support',
      description: 'Available in 15+ languages'
    },
    {
      icon: Shield,
      title: 'Secure Platform',
      description: 'Bank-level security protocols'
    }
  ]

  return (
    <div className="min-h-screen page-gradient">
      {/* Hero Section */}
      <section className="relative py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <Badge variant="outline" className="mb-4 px-4 py-2 text-sm font-medium">
              <Zap className="h-4 w-4 mr-2" />
              Enterprise Support Available
            </Badge>
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold mb-8 bg-gradient-to-r from-primary via-primary/90 to-primary/70 bg-clip-text text-transparent">
              Get Expert Help
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Our dedicated support team is here to help you navigate the world of USDT trading. 
              Get personalized assistance from crypto experts who understand your needs.
            </p>
          </motion.div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center p-6 rounded-xl bg-card/50 backdrop-blur border border-border/50 hover:bg-card/70 transition-all duration-300"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-xl mb-4">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>

          {/* Contact Methods */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20">
            {contactInfo.map((info, index) => (
              <motion.div
                key={info.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
              >
                <Card className="contact-card text-center h-full group hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-8">
                    <div className="relative inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                      <info.icon className="h-10 w-10 text-primary" />
                      <Badge 
                        variant="secondary" 
                        className="absolute -top-2 -right-2 text-xs px-2 py-1"
                      >
                        {info.badge}
                      </Badge>
                    </div>
                    <h3 className="text-xl font-bold mb-3 text-foreground">{info.title}</h3>
                    <p className="text-lg font-semibold text-primary mb-2">{info.details}</p>
                    <p className="text-muted-foreground mb-3">{info.description}</p>
                    <Badge variant="outline" className="text-xs">
                      {info.availability}
                    </Badge>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form Section */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <Card className="contact-card shadow-2xl">
              <CardHeader className="text-center pb-8">
                <CardTitle className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary via-primary/90 to-primary/70 bg-clip-text text-transparent">
                  Send us a Message
                </CardTitle>
                <CardDescription className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  Fill out the form below and our expert team will get back to you within 2 hours during business hours
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8 lg:p-12">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                  {/* Personal Information */}
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-foreground flex items-center">
                      <Users className="h-5 w-5 mr-2 text-primary" />
                      Personal Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="form-group">
                        <label htmlFor="firstName" className="form-label">
                          First Name *
                        </label>
                        <Input
                          id="firstName"
                          {...register('firstName')}
                          placeholder="Enter your first name"
                          className="form-input"
                        />
                        {errors.firstName && (
                          <p className="text-destructive text-sm mt-2 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {errors.firstName.message}
                          </p>
                        )}
                      </div>
                      <div className="form-group">
                        <label htmlFor="lastName" className="form-label">
                          Last Name *
                        </label>
                        <Input
                          id="lastName"
                          {...register('lastName')}
                          placeholder="Enter your last name"
                          className="form-input"
                        />
                        {errors.lastName && (
                          <p className="text-destructive text-sm mt-2 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {errors.lastName.message}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="form-group">
                        <label htmlFor="email" className="form-label">
                          Email Address *
                        </label>
                        <Input
                          id="email"
                          type="email"
                          {...register('email')}
                          placeholder="Enter your email address"
                          className="form-input"
                        />
                        {errors.email && (
                          <p className="text-destructive text-sm mt-2 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {errors.email.message}
                          </p>
                        )}
                      </div>
                      <div className="form-group">
                        <label htmlFor="phone" className="form-label">
                          Phone Number
                        </label>
                        <Input
                          id="phone"
                          type="tel"
                          {...register('phone')}
                          placeholder="Enter your phone number"
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="company" className="form-label">
                        Company (Optional)
                      </label>
                      <Input
                        id="company"
                        {...register('company')}
                        placeholder="Enter your company name"
                        className="form-input"
                      />
                    </div>
                  </div>

                  {/* Message Details */}
                  <div className="space-y-6 border-t border-border pt-8">
                    <h3 className="text-lg font-semibold text-foreground flex items-center">
                      <Mail className="h-5 w-5 mr-2 text-primary" />
                      Message Details
                    </h3>
                    
                    <div className="form-group">
                      <label htmlFor="subject" className="form-label">
                        Subject *
                      </label>
                      <Input
                        id="subject"
                        {...register('subject')}
                        placeholder="What's this about?"
                        className="form-input"
                      />
                      {errors.subject && (
                        <p className="text-destructive text-sm mt-1 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.subject.message}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="form-group">
                        <label htmlFor="category" className="form-label">
                          Category *
                        </label>
                        <Select
                          onValueChange={(value) => setValue('category', value)}
                        >
                          <SelectTrigger className="form-input">
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="general">General Inquiry</SelectItem>
                            <SelectItem value="technical">Technical Support</SelectItem>
                            <SelectItem value="trading">Trading Questions</SelectItem>
                            <SelectItem value="account">Account Issues</SelectItem>
                            <SelectItem value="security">Security Concerns</SelectItem>
                            <SelectItem value="partnership">Partnership</SelectItem>
                            <SelectItem value="api">API Support</SelectItem>
                            <SelectItem value="enterprise">Enterprise Solutions</SelectItem>
                            <SelectItem value="feedback">Feedback</SelectItem>
                          </SelectContent>
                        </Select>
                        {errors.category && (
                          <p className="text-destructive text-sm mt-2 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {errors.category.message}
                          </p>
                        )}
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="urgency" className="form-label">
                          Priority Level
                        </label>
                        <Select
                          defaultValue="medium"
                          onValueChange={(value: 'low' | 'medium' | 'high') => setValue('urgency', value)}
                        >
                          <SelectTrigger className="form-input">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Low - General question</SelectItem>
                            <SelectItem value="medium">Medium - Need assistance</SelectItem>
                            <SelectItem value="high">High - Urgent issue</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="message" className="form-label">
                        Message *
                      </label>
                      <Textarea
                        id="message"
                        {...register('message')}
                        placeholder="Please provide detailed information about your inquiry..."
                        className="form-textarea min-h-40"
                      />
                      {errors.message && (
                        <p className="text-destructive text-sm mt-1 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.message.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Status Messages */}
                  {submitStatus === 'success' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3 text-primary bg-primary/10 p-6 rounded-xl border border-primary/20"
                    >
                      <CheckCircle className="h-6 w-6 flex-shrink-0" />
                      <div>
                        <p className="font-semibold">Message sent successfully!</p>
                        <p className="text-sm opacity-90">We'll get back to you within 2 hours during business hours.</p>
                      </div>
                    </motion.div>
                  )}

                  {submitStatus === 'error' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3 text-destructive bg-destructive/10 p-6 rounded-xl border border-destructive/20"
                    >
                      <AlertCircle className="h-6 w-6 flex-shrink-0" />
                      <div>
                        <p className="font-semibold">Failed to send message</p>
                        <p className="text-sm opacity-90">Please try again or contact us directly via email.</p>
                      </div>
                    </motion.div>
                  )}

                  {/* Submit Button */}
                  <div className="flex flex-col sm:flex-row gap-4 items-center justify-between pt-6">
                    <div className="text-sm text-muted-foreground">
                      <Badge 
                        variant={urgency === 'high' ? 'destructive' : urgency === 'medium' ? 'default' : 'secondary'}
                        className="mr-2"
                      >
                        {urgency === 'high' ? 'High Priority' : urgency === 'medium' ? 'Medium Priority' : 'Low Priority'}
                      </Badge>
                      Expected response time: {urgency === 'high' ? '< 1 hour' : urgency === 'medium' ? '< 2 hours' : '< 24 hours'}
                    </div>
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-primary min-w-48"
                      size="lg"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current mr-3" />
                          Sending Message...
                        </>
                      ) : (
                        <>
                          <Send className="h-5 w-5 mr-3" />
                          Send Message
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 bg-muted/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="text-center mb-16"
          >
            <Badge variant="outline" className="mb-4 px-4 py-2 text-sm font-medium">
              <Star className="h-4 w-4 mr-2" />
              Most Asked Questions
            </Badge>
            <h2 className="text-4xl font-bold mb-6 bg-gradient-to-r from-primary via-primary/90 to-primary/70 bg-clip-text text-transparent">
              Frequently Asked Questions
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Quick answers to common questions about our platform and services
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {[
              {
                question: "How secure is the USDT Market platform?",
                answer: "We employ bank-level security measures including multi-signature wallets, cold storage for funds, 2FA authentication, and regular third-party security audits to ensure your assets are protected."
              },
              {
                question: "What are the trading fees and limits?",
                answer: "Our competitive trading fees start at 0.1% with volume-based discounts available. Daily trading limits vary by verification level, with verified users enjoying higher limits and reduced fees."
              },
              {
                question: "How fast are USDT transactions processed?",
                answer: "Most USDT transactions are processed within 1-5 minutes depending on network congestion. Our platform supports multiple blockchain networks for optimal speed and cost efficiency."
              },
              {
                question: "Do you offer API access for automated trading?",
                answer: "Yes, we provide comprehensive REST and WebSocket APIs with real-time market data, order management, and account information. Full documentation and SDKs are available for developers."
              },
              {
                question: "What customer support options are available?",
                answer: "We offer 24/7 support via live chat, email, and phone. Our dedicated support team consists of crypto trading specialists who can assist with technical and trading-related questions."
              },
              {
                question: "Can I trade USDT globally from any country?",
                answer: "USDT Market operates globally with compliance in major jurisdictions. However, services may be restricted in certain countries due to local regulations. Please check our terms for country-specific limitations."
              }
            ].map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.7 + index * 0.1 }}
              >
                <Card className="h-full hover:shadow-lg transition-all duration-300 border border-border/50">
                  <CardContent className="p-8">
                    <h3 className="text-lg font-bold mb-4 text-foreground flex items-start">
                      <div className="flex-shrink-0 w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mr-3 mt-0.5">
                        <span className="text-xs font-bold text-primary">{index + 1}</span>
                      </div>
                      {faq.question}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed pl-9">
                      {faq.answer}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2 }}
            className="text-center mt-16"
          >
            <Card className="inline-block p-8 bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
              <CardContent className="p-0">
                <h3 className="text-xl font-bold mb-3 text-foreground">Still have questions?</h3>
                <p className="text-muted-foreground mb-6">
                  Our expert support team is ready to help you with any additional questions
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button variant="outline" size="lg" className="group">
                    <Mail className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform" />
                    Email Support
                  </Button>
                  <Button size="lg" className="group">
                    <Phone className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform" />
                    Call Us Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>
    </div>
  )
}