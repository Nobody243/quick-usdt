import { cn } from '@/lib/utils'

interface TypographyProps {
  children: React.ReactNode
  className?: string
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div'
}

export function Typography({ children, className, as: Component = 'div' }: TypographyProps) {
  return (
    <Component className={cn(className)}>
      {children}
    </Component>
  )
}

// Heading components with responsive sizing
export function Heading1({ children, className }: TypographyProps) {
  return (
    <h1 className={cn('heading-xl', className)}>
      {children}
    </h1>
  )
}

export function Heading2({ children, className }: TypographyProps) {
  return (
    <h2 className={cn('heading-lg', className)}>
      {children}
    </h2>
  )
}

export function Heading3({ children, className }: TypographyProps) {
  return (
    <h3 className={cn('heading-md', className)}>
      {children}
    </h3>
  )
}

export function Heading4({ children, className }: TypographyProps) {
  return (
    <h4 className={cn('heading-sm', className)}>
      {children}
    </h4>
  )
}

// Body text components
export function BodyLarge({ children, className }: TypographyProps) {
  return (
    <p className={cn('body-lg', className)}>
      {children}
    </p>
  )
}

export function BodySmall({ children, className }: TypographyProps) {
  return (
    <p className={cn('body-sm', className)}>
      {children}
    </p>
  )
}

// Trade-specific typography
export function TradeBuyText({ children, className }: TypographyProps) {
  return (
    <span className={cn('text-trade-buy', className)}>
      {children}
    </span>
  )
}

export function TradeSellText({ children, className }: TypographyProps) {
  return (
    <span className={cn('text-trade-sell', className)}>
      {children}
    </span>
  )
}
