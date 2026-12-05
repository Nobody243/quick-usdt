'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu } from 'lucide-react'

import { signOut } from '@/lib/actions/auth'
import type { SessionUser } from '@/lib/data/types'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { accountLinks, PUBLIC_LINKS, type NavLink } from './nav-links'

function LinkList({
  links,
  onNavigate,
}: {
  links: NavLink[]
  onNavigate: () => void
}) {
  return (
    <ul className="grid gap-1">
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            onClick={onNavigate}
            className="block rounded-md px-3 py-2 text-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function MobileNav({ user }: { user: SessionUser | null }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Open menu"
        >
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="gap-5">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
          <SheetDescription>
            {user
              ? `Signed in as ${user.username}`
              : 'Browse offers or sign in'}
          </SheetDescription>
        </SheetHeader>
        <nav aria-label="Mobile" className="grid gap-4">
          <LinkList links={PUBLIC_LINKS} onNavigate={close} />
          <Separator />
          {user ? (
            <>
              <LinkList links={accountLinks(user.role)} onNavigate={close} />
              <form action={signOut}>
                <Button type="submit" variant="outline" className="w-full">
                  Sign out
                </Button>
              </form>
            </>
          ) : (
            <div className="grid gap-2">
              <Button asChild onClick={close}>
                <Link href="/auth/sign-in">Sign in</Link>
              </Button>
            </div>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  )
}
