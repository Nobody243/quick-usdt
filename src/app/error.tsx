'use client'

import { useEffect } from 'react'
import { TriangleAlert } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/shared/empty-state'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="container flex flex-1 items-center justify-center py-16">
      <EmptyState
        icon={TriangleAlert}
        title="Something went wrong"
        description="The page could not be loaded. You can try again; if the problem continues, come back later."
        action={<Button onClick={reset}>Try again</Button>}
        className="w-full max-w-md"
      />
    </div>
  )
}
