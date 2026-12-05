import { Skeleton } from '@/components/ui/skeleton'

export default function Loading() {
  return (
    <div
      className="container grid gap-6 py-10"
      role="status"
      aria-label="Loading"
    >
      <div className="grid gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <Skeleton className="h-24 w-full" />
      <div className="grid gap-2">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    </div>
  )
}
