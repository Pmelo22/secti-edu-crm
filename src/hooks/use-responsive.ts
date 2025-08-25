"use client"

import { useState, useEffect } from 'react'

interface BreakpointConfig {
  sm: number
  md: number
  lg: number
  xl: number
  '2xl': number
}

const defaultBreakpoints: BreakpointConfig = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536
}

interface ResponsiveState {
  width: number
  height: number
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
  isLargeDesktop: boolean
  breakpoint: keyof BreakpointConfig | 'xs'
}

export function useResponsive(breakpoints: BreakpointConfig = defaultBreakpoints): ResponsiveState {
  const [state, setState] = useState<ResponsiveState>({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
    isMobile: false,
    isTablet: false,
    isDesktop: false,
    isLargeDesktop: false,
    breakpoint: 'xs'
  })

  useEffect(() => {
    const updateState = () => {
      const width = window.innerWidth
      const height = window.innerHeight

      let breakpoint: keyof BreakpointConfig | 'xs' = 'xs'
      
      if (width >= breakpoints['2xl']) breakpoint = '2xl'
      else if (width >= breakpoints.xl) breakpoint = 'xl'
      else if (width >= breakpoints.lg) breakpoint = 'lg'
      else if (width >= breakpoints.md) breakpoint = 'md'
      else if (width >= breakpoints.sm) breakpoint = 'sm'

      setState({
        width,
        height,
        isMobile: width < breakpoints.md,
        isTablet: width >= breakpoints.md && width < breakpoints.lg,
        isDesktop: width >= breakpoints.lg && width < breakpoints.xl,
        isLargeDesktop: width >= breakpoints.xl,
        breakpoint
      })
    }

    // Initial check
    updateState()

    // Listen for window resize
    window.addEventListener('resize', updateState)
    
    // Listen for orientation change on mobile
    window.addEventListener('orientationchange', () => {
      // Small delay to ensure the viewport has updated
      setTimeout(updateState, 100)
    })

    return () => {
      window.removeEventListener('resize', updateState)
      window.removeEventListener('orientationchange', updateState)
    }
  }, [breakpoints])

  return state
}

// Utility hooks for specific breakpoints
export function useIsMobile(breakpoint = 768): boolean {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const updateState = () => {
      setIsMobile(window.innerWidth < breakpoint)
    }

    updateState()
    window.addEventListener('resize', updateState)

    return () => window.removeEventListener('resize', updateState)
  }, [breakpoint])

  return isMobile
}

export function useIsTablet(): boolean {
  const [isTablet, setIsTablet] = useState(false)

  useEffect(() => {
    const updateState = () => {
      const width = window.innerWidth
      setIsTablet(width >= 768 && width < 1024)
    }

    updateState()
    window.addEventListener('resize', updateState)

    return () => window.removeEventListener('resize', updateState)
  }, [])

  return isTablet
}

export function useIsDesktop(breakpoint = 1024): boolean {
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    const updateState = () => {
      setIsDesktop(window.innerWidth >= breakpoint)
    }

    updateState()
    window.addEventListener('resize', updateState)

    return () => window.removeEventListener('resize', updateState)
  }, [breakpoint])

  return isDesktop
}

// Hook for device capabilities
export function useDeviceCapabilities() {
  const [capabilities, setCapabilities] = useState({
    hasTouchScreen: false,
    hasHover: false,
    prefersReducedMotion: false,
    supportsCSSGrid: false,
    supportsIntersectionObserver: false
  })

  useEffect(() => {
    const updateCapabilities = () => {
      setCapabilities({
        hasTouchScreen: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
        hasHover: window.matchMedia('(hover: hover)').matches,
        prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        supportsCSSGrid: typeof CSS !== 'undefined' && CSS.supports('display', 'grid'),
        supportsIntersectionObserver: typeof IntersectionObserver !== 'undefined'
      })
    }

    updateCapabilities()

    // Listen for preference changes
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    mediaQuery.addEventListener('change', updateCapabilities)

    return () => {
      mediaQuery.removeEventListener('change', updateCapabilities)
    }
  }, [])

  return capabilities
}

// Hook for viewport dimensions with debouncing
export function useViewportSize(debounceMs = 100) {
  const [size, setSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
    aspectRatio: 0
  })

  useEffect(() => {
    let timeoutId: NodeJS.Timeout

    const updateSize = () => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => {
        const width = window.innerWidth
        const height = window.innerHeight
        setSize({
          width,
          height,
          aspectRatio: width / height
        })
      }, debounceMs)
    }

    updateSize()
    window.addEventListener('resize', updateSize)

    return () => {
      clearTimeout(timeoutId)
      window.removeEventListener('resize', updateSize)
    }
  }, [debounceMs])

  return size
}
