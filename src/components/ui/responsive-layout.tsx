"use client"

import { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { useResponsive } from '@/hooks/use-responsive'

interface ResponsiveContainerProps {
  children: ReactNode
  className?: string
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

export function ResponsiveContainer({ 
  children, 
  className, 
  maxWidth = 'xl',
  padding = 'md'
}: ResponsiveContainerProps) {
  const { isMobile, isTablet } = useResponsive()

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md', 
    lg: 'max-w-lg',
    xl: 'max-w-7xl',
    '2xl': 'max-w-none',
    full: 'max-w-full'
  }

  const paddingClasses = {
    none: '',
    sm: 'px-2 sm:px-4',
    md: 'px-4 sm:px-6 lg:px-8',
    lg: 'px-6 sm:px-8 lg:px-12'
  }

  return (
    <div className={cn(
      'mx-auto w-full',
      maxWidthClasses[maxWidth],
      paddingClasses[padding],
      className
    )}>
      {children}
    </div>
  )
}

interface ResponsiveGridProps {
  children: ReactNode
  className?: string
  cols?: {
    base?: number
    sm?: number
    md?: number
    lg?: number
    xl?: number
  }
  gap?: 'sm' | 'md' | 'lg' | 'xl'
}

export function ResponsiveGrid({ 
  children, 
  className,
  cols = { base: 1, sm: 2, lg: 3 },
  gap = 'md'
}: ResponsiveGridProps) {
  const gapClasses = {
    sm: 'gap-2 sm:gap-3',
    md: 'gap-3 sm:gap-4 lg:gap-6',
    lg: 'gap-4 sm:gap-6 lg:gap-8',
    xl: 'gap-6 sm:gap-8 lg:gap-10'
  }

  const getGridCols = () => {
    const classes = []
    
    if (cols.base) classes.push(`grid-cols-${cols.base}`)
    if (cols.sm) classes.push(`sm:grid-cols-${cols.sm}`)
    if (cols.md) classes.push(`md:grid-cols-${cols.md}`)
    if (cols.lg) classes.push(`lg:grid-cols-${cols.lg}`)
    if (cols.xl) classes.push(`xl:grid-cols-${cols.xl}`)
    
    return classes.join(' ')
  }

  return (
    <div className={cn(
      'grid',
      getGridCols(),
      gapClasses[gap],
      className
    )}>
      {children}
    </div>
  )
}

interface ResponsiveStackProps {
  children: ReactNode
  className?: string
  direction?: 'vertical' | 'horizontal'
  align?: 'start' | 'center' | 'end' | 'stretch'
  spacing?: 'sm' | 'md' | 'lg' | 'xl'
  responsive?: boolean
}

export function ResponsiveStack({ 
  children, 
  className,
  direction = 'vertical',
  align = 'stretch',
  spacing = 'md',
  responsive = true
}: ResponsiveStackProps) {
  const spacingClasses = {
    sm: direction === 'vertical' ? 'space-y-2' : 'space-x-2',
    md: direction === 'vertical' ? 'space-y-4' : 'space-x-4',
    lg: direction === 'vertical' ? 'space-y-6' : 'space-x-6',
    xl: direction === 'vertical' ? 'space-y-8' : 'space-x-8'
  }

  const alignClasses = {
    start: direction === 'vertical' ? 'items-start' : 'justify-start',
    center: direction === 'vertical' ? 'items-center' : 'justify-center',
    end: direction === 'vertical' ? 'items-end' : 'justify-end',
    stretch: direction === 'vertical' ? 'items-stretch' : 'justify-stretch'
  }

  const directionClass = direction === 'vertical' ? 'flex-col' : 'flex-row'
  const responsiveClass = responsive && direction === 'horizontal' ? 'flex-col sm:flex-row' : directionClass

  return (
    <div className={cn(
      'flex',
      responsiveClass,
      alignClasses[align],
      spacingClasses[spacing],
      className
    )}>
      {children}
    </div>
  )
}

interface ResponsiveCardProps {
  children: ReactNode
  className?: string
  padding?: 'sm' | 'md' | 'lg'
  hover?: boolean
}

export function ResponsiveCard({ 
  children, 
  className,
  padding = 'md',
  hover = false
}: ResponsiveCardProps) {
  const paddingClasses = {
    sm: 'p-3 sm:p-4',
    md: 'p-4 sm:p-6',
    lg: 'p-6 sm:p-8'
  }

  return (
    <div className={cn(
      'bg-white rounded-lg border border-gray-200 shadow-sm',
      paddingClasses[padding],
      hover && 'hover:shadow-md transition-shadow duration-200',
      className
    )}>
      {children}
    </div>
  )
}

interface ResponsiveTextProps {
  children: ReactNode
  variant?: 'h1' | 'h2' | 'h3' | 'h4' | 'body' | 'caption' | 'small'
  className?: string
}

export function ResponsiveText({ 
  children, 
  variant = 'body',
  className 
}: ResponsiveTextProps) {
  const variantClasses = {
    h1: 'text-2xl sm:text-3xl lg:text-4xl font-bold',
    h2: 'text-xl sm:text-2xl lg:text-3xl font-semibold',
    h3: 'text-lg sm:text-xl lg:text-2xl font-semibold',
    h4: 'text-base sm:text-lg lg:text-xl font-medium',
    body: 'text-sm sm:text-base',
    caption: 'text-xs sm:text-sm text-muted-foreground',
    small: 'text-xs text-muted-foreground'
  }

  const Component = variant.startsWith('h') ? variant as keyof JSX.IntrinsicElements : 'p'

  return (
    <Component className={cn(variantClasses[variant], className)}>
      {children}
    </Component>
  )
}

// Hook para breakpoints condicionais
export function useBreakpointValue<T>(values: {
  base?: T
  sm?: T
  md?: T
  lg?: T
  xl?: T
  '2xl'?: T
}): T | undefined {
  const { breakpoint } = useResponsive()

  if (breakpoint === '2xl' && values['2xl'] !== undefined) return values['2xl']
  if (breakpoint === 'xl' && values.xl !== undefined) return values.xl
  if (breakpoint === 'lg' && values.lg !== undefined) return values.lg
  if (breakpoint === 'md' && values.md !== undefined) return values.md
  if (breakpoint === 'sm' && values.sm !== undefined) return values.sm
  
  return values.base
}
