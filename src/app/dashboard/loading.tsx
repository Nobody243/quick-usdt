import { Skeleton } from '@/components/ui/skeleton'

export default function Loading() {
  return (
    <div
      className="container grid max-w-5xl gap-10 py-10 sm:py-14"
      role="status"
      aria-label="Loading"
    >
      <div className="grid gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <Skeleton className="h-72 w-full rounded-3xl" />
      <div className="grid gap-2">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    </div>
  )
}
