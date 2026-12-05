import Link from 'next/link'
import { SearchX } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/shared/empty-state'

export default function NotFound() {
  return (
    <div className="container flex flex-1 items-center justify-center py-16">
      <EmptyState
        icon={SearchX}
        title="Page not found"
        description="The page or offer you are looking for does not exist or is no longer available."
        action={
          <Button asChild>
            <Link href="/marketplace">Browse the marketplace</Link>
          </Button>
        }
        className="w-full max-w-md"
      />
    </div>
  )
}
