import { cn } from '@/lib/utils'

interface SectionProps {
  children: React.ReactNode
  className?: string
  background?: 'default' | 'muted'
}

export function Section({ children, className, background = 'default' }: SectionProps) {
  return (
    <section 
      className={cn(
        'py-16 sm:py-20 lg:py-24',
        background === 'muted' && 'bg-muted/30',
        className
      )}
    >
      {children}
    </section>
  )
}
