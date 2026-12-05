import type { Role } from '@/lib/data/types'

export interface NavLink {
  href: string
  label: string
}

export const PUBLIC_LINKS: NavLink[] = [
  { href: '/marketplace', label: 'Marketplace' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#faq', label: 'FAQ' },
]

export function accountLinks(role: Role): NavLink[] {
  return [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/trades', label: 'Trades' },
    ...(role === 'seller'
      ? [{ href: '/seller/ads', label: 'My offers' }]
      : [{ href: '/kyc', label: 'Become a seller' }]),
    ...(role === 'admin' ? [{ href: '/admin/kyc', label: 'KYC review' }] : []),
    { href: '/profile', label: 'Profile' },
  ]
}
