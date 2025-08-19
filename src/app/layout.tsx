import type { Metadata } from 'next'
import './globals.css'
import { ThemeProvider } from '@/components/layout/theme-provider'
import { Navbar } from '@/components/navbar/Navbar'
import { Footer } from '@/components/layout/footer'
import { Toaster } from 'sonner'

export const metadata: Metadata = {
  title: 'USDT Marketplace - Secure P2P Trading',
  description:
    'A secure, peer-to-peer USDT trading marketplace where users can build trading reputation through verified transactions and reviews.',
  keywords: [
    'USDT',
    'cryptocurrency',
    'peer-to-peer',
    'trading',
    'marketplace',
    'P2P',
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
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
