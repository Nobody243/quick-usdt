import type { Metadata } from 'next'
import './globals.css'
import { ThemeProvider } from '@/components/layout/theme-provider'
import NavBar from '@/components/layout/NavBar'
import { Footer } from '@/components/layout/footer'
import { Toaster } from 'sonner'

export const metadata: Metadata = {
  title: 'QuickUSDT - Secure P2P USDT Trading',
  description:
    'A secure, peer-to-peer USDT trading marketplace with KYC verification, role-based system, and comprehensive buyer-seller profiles.',
  keywords: [
    'USDT',
    'cryptocurrency',
    'peer-to-peer',
    'trading',
    'marketplace',
    'P2P',
    'KYC',
    'verification',
    'secure trading'
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="relative flex min-h-screen flex-col">
            <NavBar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
