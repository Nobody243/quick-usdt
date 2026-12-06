import Link from 'next/link'

import { isDemoMode, REPO_URL } from '@/lib/config'
import { Logo } from './logo'

const columns = [
  {
    title: 'Product',
    links: [
      { href: '/marketplace', label: 'Marketplace' },
      { href: '/marketplace?side=buy', label: 'Buy USDT' },
      { href: '/marketplace?side=sell', label: 'Sell USDT' },
    ],
  },
  {
    title: 'Learn',
    links: [
      { href: '/#how-it-works', label: 'How it works' },
      { href: '/#safeguards', label: 'Safeguards' },
      { href: '/#faq', label: 'FAQ' },
    ],
  },
  {
    title: 'Account',
    links: [
      { href: '/auth/sign-in', label: isDemoMode ? 'Try the demo' : 'Sign in' },
      { href: '/dashboard', label: 'Dashboard' },
      { href: '/kyc', label: 'Become a seller' },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t">
      <div className="container grid gap-10 py-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="grid content-start gap-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            A peer-to-peer USDT marketplace interface, built as a portfolio
            project with Next.js and Supabase.
          </p>
        </div>
        {columns.map((column) => (
          <nav
            key={column.title}
            aria-label={column.title}
            className="grid content-start gap-3"
          >
            <h2 className="eyebrow">{column.title}</h2>
            <ul className="grid gap-2 text-sm">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t">
        <div className="container flex flex-col gap-2 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            Not a financial service. Nothing on this site is an offer to buy or
            sell any asset, and no real funds or crypto are handled.
          </p>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Source on GitHub
          </a>
        </div>
      </div>
      <div aria-hidden className="overflow-hidden">
        <p className="display -mb-[0.12em] select-none whitespace-nowrap text-center text-[19.5vw] leading-[0.8] tracking-[-0.065em] text-foreground/[0.06]">
          Quick USDT
        </p>
      </div>
    </footer>
  )
}
