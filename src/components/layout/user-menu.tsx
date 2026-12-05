'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import { ChevronDown, LogOut } from 'lucide-react'

import { signOut } from '@/lib/actions/auth'
import type { SessionUser } from '@/lib/data/types'
import { initials } from '@/lib/format'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { accountLinks } from './nav-links'

export function UserMenu({ user }: { user: SessionUser }) {
  const [pending, startTransition] = useTransition()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-9 gap-2 px-1.5">
          <Avatar className="size-7">
            <AvatarFallback>{initials(user.username)}</AvatarFallback>
          </Avatar>
          <span className="hidden max-w-[10rem] truncate text-sm lg:inline">
            {user.username}
          </span>
          <ChevronDown className="text-muted-foreground" />
          <span className="sr-only">Open account menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="truncate">{user.full_name ?? user.username}</span>
          <span className="font-mono text-xs font-normal capitalize text-muted-foreground">
            {user.role} account
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {accountLinks(user.role).map((link) => (
          <DropdownMenuItem key={link.href} asChild>
            <Link href={link.href}>{link.label}</Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={pending}
          onSelect={() => startTransition(() => signOut())}
        >
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
