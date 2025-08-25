"use client"

import { useState, useEffect, useRef, type ComponentType, type ReactElement } from 'react'
import { Card } from './card'

interface LazyLoaderProps {
  children: ReactElement
  fallback?: ReactElement
  delay?: number
  rootMargin?: string
  threshold?: number
  className?: string
}

export function LazyLoader({
  children,
  fallback,
  delay = 150,
  rootMargin = '50px',
  threshold = 0.1,
  className
}: LazyLoaderProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [shouldRender, setShouldRender] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      {
        rootMargin,
        threshold,
      }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [rootMargin, threshold])

  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        setShouldRender(true)
      }, delay)

      return () => clearTimeout(timer)
    }
  }, [isVisible, delay])

  const defaultFallback = (
    <Card className={`p-6 animate-pulse ${className || ''}`}>
      <div className="space-y-4">
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        <div className="h-32 bg-gray-100 rounded"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      </div>
    </Card>
  )

  return (
    <div ref={ref} className={className}>
      {shouldRender ? children : (fallback || defaultFallback)}
    </div>
  )
}

// Hook para lazy loading de componentes
export function useLazyComponent<T extends ComponentType<any>>(
  importFn: () => Promise<{ default: T }>,
  deps: any[] = []
) {
  const [Component, setComponent] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    importFn()
      .then((module) => {
        if (mounted) {
          setComponent(() => module.default)
          setLoading(false)
        }
      })
      .catch((error) => {
        console.error('Erro ao carregar componente:', error)
        if (mounted) {
          setLoading(false)
        }
      })

    return () => {
      mounted = false
    }
  }, deps)

  return { Component, loading }
}

// Wrapper para lazy loading de páginas/seções pesadas
export function LazySection({
  children,
  className,
  loadingText = "Carregando...",
}: {
  children: React.ReactNode
  className?: string
  loadingText?: string
}) {
  return (
    <LazyLoader
      className={className}
      fallback={
        <div className="flex items-center justify-center p-8">
          <div className="flex items-center space-x-2 text-gray-500">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span>{loadingText}</span>
          </div>
        </div>
      }
    >
      <>{children}</>
    </LazyLoader>
  )
}
