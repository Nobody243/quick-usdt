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
            <div className="lg:col-span-4 space-y-6">
              <Link href="/" className="flex items-center space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/80 shadow-lg">
                  <TrendingUp className="h-6 w-6 text-primary-foreground" />
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-primary via-primary/90 to-primary/70 bg-clip-text text-transparent">
                  USDT Market
                </span>
              </Link>
              
              <p className="text-muted-foreground text-lg leading-relaxed max-w-md">
                The most trusted platform for USDT trading with advanced security, 
                instant settlements, and 24/7 professional support.
              </p>
              
              <div className="flex flex-col space-y-3">
                <div className="flex items-center space-x-3 text-sm">
                  <Shield className="h-5 w-5 text-primary" />
                  <span className="text-foreground font-medium">Bank-Level Security</span>
                </div>
                <div className="flex items-center space-x-3 text-sm">
                  <Globe className="h-5 w-5 text-primary" />
                  <span className="text-foreground font-medium">Global Coverage</span>
                </div>
                <div className="flex items-center space-x-3 text-sm">
                  <Mail className="h-5 w-5 text-primary" />
                  <span className="text-foreground font-medium">24/7 Support</span>
                </div>
              </div>

              {/* Social Links */}
              <div className="flex items-center space-x-4 pt-4">
                <Link
                  href="https://twitter.com/usdtmarket"
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground transition-all duration-200 group"
                >
                  <Twitter className="h-5 w-5" />
                </Link>
                <Link
                  href="https://github.com/usdtmarket"
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground transition-all duration-200 group"
                >
                  <Github className="h-5 w-5" />
                </Link>
                <Link
                  href="https://linkedin.com/company/usdtmarket"
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground transition-all duration-200 group"
                >
                  <Linkedin className="h-5 w-5" />
                </Link>
                <Link
                  href="https://youtube.com/usdtmarket"
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground transition-all duration-200 group"
                >
                  <Youtube className="h-5 w-5" />
                </Link>
              </div>
            </div>

            {/* Links Sections */}
            <div className="lg:col-span-8">
              <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                {/* Products */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
                    Products
                  </h3>
                  <ul className="space-y-3">
                    {footerLinks.products.map((link) => (
                      <li key={link.name}>
                        <Link
                          href={link.href}
                          className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200 hover:underline underline-offset-4 flex items-center group"
                        >
                          {link.name}
                          <ArrowRight className="h-3 w-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Company */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
                    Company
                  </h3>
                  <ul className="space-y-3">
                    {footerLinks.company.map((link) => (
                      <li key={link.name}>
                        <Link
                          href={link.href}
                          className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200 hover:underline underline-offset-4 flex items-center group"
                        >
                          {link.name}
                          <ArrowRight className="h-3 w-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Support */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
                    Support
                  </h3>
                  <ul className="space-y-3">
                    {footerLinks.support.map((link) => (
                      <li key={link.name}>
                        <Link
                          href={link.href}
                          className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200 hover:underline underline-offset-4 flex items-center group"
                        >
                          {link.name}
                          <ArrowRight className="h-3 w-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Legal */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
                    Legal
                  </h3>
                  <ul className="space-y-3">
                    {footerLinks.legal.map((link) => (
                      <li key={link.name}>
                        <Link
                          href={link.href}
                          className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200 hover:underline underline-offset-4 flex items-center group"
                        >
                          {link.name}
                          <ArrowRight className="h-3 w-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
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
        <div className="border-t border-border py-12">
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
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className="flex-1 px-4 py-3 text-sm bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all duration-200"
                />
                <button className="px-6 py-3 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:bg-primary/90 transition-all duration-200 shadow-lg hover:shadow-xl whitespace-nowrap">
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
        <div className="border-t border-border py-8">
          <div className="flex flex-col items-center justify-between space-y-6 lg:flex-row lg:space-y-0">
            <div className="flex flex-col items-center space-y-2 lg:flex-row lg:space-y-0 lg:space-x-6">
              <p className="text-sm text-muted-foreground">
                © 2024 USDT Market. All rights reserved.
              </p>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-xs text-muted-foreground">All Systems Operational</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-y-2 lg:space-y-0 lg:space-x-6 flex-col lg:flex-row">
              <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                <span>Global</span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                <Phone className="h-3 w-3" />
                <span>24/7 Support</span>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  )
}
