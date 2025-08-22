import Link from 'next/link'
import { Container } from '@/components/ui/container'
import { TrendingUp, Mail, Shield, MapPin, Phone, Globe, Twitter, Github, Linkedin, Youtube, ArrowRight } from 'lucide-react'

const footerLinks = {
  products: [
    { name: 'USDT Trading', href: '/trading' },
    { name: 'P2P Exchange', href: '/p2p' },
    { name: 'Spot Trading', href: '/spot' },
    { name: 'API Access', href: '/api' },
  ],
  company: [
    { name: 'About Us', href: '/about' },
    { name: 'Careers', href: '/careers' },
    { name: 'Press', href: '/press' },
    { name: 'Blog', href: '/blog' },
  ],
  support: [
    { name: 'Help Center', href: '/help' },
    { name: 'Contact Support', href: '/contact' },
    { name: 'Trading Guide', href: '/guide' },
    { name: 'API Documentation', href: '/docs' },
  ],
  legal: [
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Terms of Service', href: '/terms' },
    { name: 'Cookie Policy', href: '/cookies' },
    { name: 'Compliance', href: '/compliance' },
  ],
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <Container>
        {/* Main Footer Content */}
        <div className="py-16">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Brand Section */}
            <div className="space-y-6 lg:col-span-4">
              <Link href="/" className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-10 h-10 shadow-lg rounded-xl bg-gradient-to-br from-primary to-primary/80">
                  <TrendingUp className="w-6 h-6 text-primary-foreground" />
                </div>
                <span className="text-2xl font-bold text-transparent bg-gradient-to-r from-primary via-primary/90 to-primary/70 bg-clip-text">
                  USDT Market
                </span>
              </Link>
              
              <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
                The most trusted platform for USDT trading with advanced security, 
                instant settlements, and 24/7 professional support.
              </p>
              
              <div className="flex flex-col space-y-3">
                <div className="flex items-center space-x-3 text-sm">
                  <Shield className="w-5 h-5 text-primary" />
                  <span className="font-medium text-foreground">Bank-Level Security</span>
                </div>
                <div className="flex items-center space-x-3 text-sm">
                  <Globe className="w-5 h-5 text-primary" />
                  <span className="font-medium text-foreground">Global Coverage</span>
                </div>
                <div className="flex items-center space-x-3 text-sm">
                  <Mail className="w-5 h-5 text-primary" />
                  <span className="font-medium text-foreground">24/7 Support</span>
                </div>
              </div>

              {/* Social Links */}
              <div className="flex items-center pt-4 space-x-4">
                <Link
                  href="https://twitter.com/usdtmarket"
                  className="flex items-center justify-center w-10 h-10 transition-all duration-200 rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground group"
                >
                  <Twitter className="w-5 h-5" />
                </Link>
                <Link
                  href="https://github.com/usdtmarket"
                  className="flex items-center justify-center w-10 h-10 transition-all duration-200 rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground group"
                >
                  <Github className="w-5 h-5" />
                </Link>
                <Link
                  href="https://linkedin.com/company/usdtmarket"
                  className="flex items-center justify-center w-10 h-10 transition-all duration-200 rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground group"
                >
                  <Linkedin className="w-5 h-5" />
                </Link>
                <Link
                  href="https://youtube.com/usdtmarket"
                  className="flex items-center justify-center w-10 h-10 transition-all duration-200 rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground group"
                >
                  <Youtube className="w-5 h-5" />
                </Link>
              </div>
            </div>

            {/* Links Sections */}
            <div className="lg:col-span-8">
              <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                {/* Products */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold tracking-wider uppercase text-foreground">
                    Products
                  </h3>
                  <ul className="space-y-3">
                    {footerLinks.products.map((link) => (
                      <li key={link.name}>
                        <Link
                          href={link.href}
                          className="flex items-center text-sm transition-colors duration-200 text-muted-foreground hover:text-primary hover:underline underline-offset-4 group"
                        >
                          {link.name}
                          <ArrowRight className="w-3 h-3 ml-1 transition-opacity duration-200 opacity-0 group-hover:opacity-100" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Company */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold tracking-wider uppercase text-foreground">
                    Company
                  </h3>
                  <ul className="space-y-3">
                    {footerLinks.company.map((link) => (
                      <li key={link.name}>
                        <Link
                          href={link.href}
                          className="flex items-center text-sm transition-colors duration-200 text-muted-foreground hover:text-primary hover:underline underline-offset-4 group"
                        >
                          {link.name}
                          <ArrowRight className="w-3 h-3 ml-1 transition-opacity duration-200 opacity-0 group-hover:opacity-100" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Support */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold tracking-wider uppercase text-foreground">
                    Support
                  </h3>
                  <ul className="space-y-3">
                    {footerLinks.support.map((link) => (
                      <li key={link.name}>
                        <Link
                          href={link.href}
                          className="flex items-center text-sm transition-colors duration-200 text-muted-foreground hover:text-primary hover:underline underline-offset-4 group"
                        >
                          {link.name}
                          <ArrowRight className="w-3 h-3 ml-1 transition-opacity duration-200 opacity-0 group-hover:opacity-100" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Legal */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold tracking-wider uppercase text-foreground">
                    Legal
                  </h3>
                  <ul className="space-y-3">
                    {footerLinks.legal.map((link) => (
                      <li key={link.name}>
                        <Link
                          href={link.href}
                          className="flex items-center text-sm transition-colors duration-200 text-muted-foreground hover:text-primary hover:underline underline-offset-4 group"
                        >
                          {link.name}
                          <ArrowRight className="w-3 h-3 ml-1 transition-opacity duration-200 opacity-0 group-hover:opacity-100" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Newsletter Section */}
        <div className="py-12 border-t border-border">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">
                Stay Updated
              </h3>
              <p className="text-muted-foreground">
                Get the latest market insights, trading tips, and platform updates delivered to your inbox.
              </p>
            </div>
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className="flex-1 px-4 py-3 text-sm transition-all duration-200 border rounded-lg bg-input border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50"
                />
                <button className="px-6 py-3 text-sm font-medium transition-all duration-200 rounded-lg shadow-lg bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-xl whitespace-nowrap">
                  Subscribe
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                By subscribing, you agree to our Privacy Policy and consent to receive updates.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="py-8 border-t border-border">
          <div className="flex flex-col items-center justify-between space-y-6 lg:flex-row lg:space-y-0">
            <div className="flex flex-col items-center space-y-2 lg:flex-row lg:space-y-0 lg:space-x-6">
              <p className="text-sm text-muted-foreground">
                © 2024 USDT Market. All rights reserved.
              </p>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-muted-foreground">All Systems Operational</span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col items-center space-y-2 lg:space-y-0 lg:space-x-6 lg:flex-row">
              <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                <MapPin className="w-3 h-3" />
                <span>Global</span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                <Phone className="w-3 h-3" />
                <span>24/7 Support</span>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  )
}
