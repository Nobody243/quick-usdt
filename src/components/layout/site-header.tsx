import Link from 'next/link'

import { getSessionUser } from '@/lib/auth'
import { isDemoMode } from '@/lib/config'
import { Button } from '@/components/ui/button'
import { LocalTime } from './local-time'
import { Logo } from './logo'
import { MainNav } from './main-nav'
import { MobileNav } from './mobile-nav'
import { PUBLIC_LINKS } from './nav-links'
import { ThemeToggle } from './theme-toggle'
import { UserMenu } from './user-menu'

export async function SiteHeader() {
  const user = await getSessionUser()
  const links = user
    ? [
        PUBLIC_LINKS[0],
        { href: '/dashboard', label: 'Dashboard' },
        { href: '/trades', label: 'Trades' },
        ...(user.role === 'seller'
          ? [{ href: '/seller/ads', label: 'My offers' }]
          : []),
      ]
    : PUBLIC_LINKS

  return (
    <header className="sticky top-0 z-40 border-b border-transparent bg-background/80 backdrop-blur-md">
      <div className="container flex h-14 items-center gap-8">
        <Logo />
        <dl className="hidden gap-10 text-xs leading-tight xl:flex">
          <div>
            <dt className="text-muted-foreground">Market:</dt>
            <dd>USDT / PKR, peer to peer</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Based in:</dt>
            <dd>
              Pakistan (<LocalTime />)
            </dd>
          </div>
        </dl>
        <MainNav links={links} />
        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          {user ? (
            <UserMenu user={user} />
          ) : (
            <Button asChild size="sm" className="hidden md:inline-flex">
              <Link href="/auth/sign-in">
                {isDemoMode ? 'Try the demo' : 'Sign in'}
              </Link>
            </Button>
          )}
          <MobileNav user={user} />
        </div>
      </div>
    </header>
  )
}
