'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { getEventsWithLocations, type Event } from '@/lib/client-queries'

// Cache global para compartilhar dados entre componentes
const globalCache = {
  events: [] as Event[],
  lastFetch: 0,
  loading: false,
}

const CACHE_DURATION = 5 * 60 * 1000 // 5 minutos
const CLEANUP_INTERVAL = 10 * 60 * 1000 // 10 minutos

export function useEventsCache() {
  const [events, setEvents] = useState<Event[]>(globalCache.events)
  const [loading, setLoading] = useState(false)
  const mountedRef = useRef(true)

  const filterFutureEvents = useCallback((eventsList: Event[]): Event[] => {
    const now = new Date()
    return eventsList.filter(event => {
      const eventEndDate = new Date(event.end_date)
      return eventEndDate > now // Evento que ainda não terminou
    })
  }, [])

  const loadEvents = useCallback(async (force = false) => {
    // Verifica se o cache ainda é válido
    const now = Date.now()
    const isCacheValid = (now - globalCache.lastFetch) < CACHE_DURATION
    
    if (!force && isCacheValid && globalCache.events.length > 0) {
      setEvents(globalCache.events)
      return
    }

    if (globalCache.loading) {
      // Se já está carregando, aguarda o resultado
      const checkLoading = () => {
        if (!globalCache.loading && mountedRef.current) {
          setEvents(globalCache.events)
          setLoading(false)
        } else if (globalCache.loading) {
          setTimeout(checkLoading, 100)
        }
      }
      setLoading(true)
      checkLoading()
      return
    }

    try {
      globalCache.loading = true
      setLoading(true)
      
      const eventsWithLocations = await getEventsWithLocations()
      const activeEvents = filterFutureEvents(eventsWithLocations)
      
      if (mountedRef.current) {
        globalCache.events = activeEvents
        globalCache.lastFetch = now
        setEvents(activeEvents)
      }
    } catch (error) {
      console.error("Error loading events with locations:", error)
      if (mountedRef.current) {
        setEvents([])
      }
    } finally {
      globalCache.loading = false
      if (mountedRef.current) {
        setLoading(false)
      }
    }
  }, [filterFutureEvents])

  const refreshEvents = useCallback(async () => {
    await loadEvents(true)
  }, [loadEvents])

  // Cleanup de eventos expirados
  const cleanupExpiredEvents = useCallback(() => {
    const filteredEvents = filterFutureEvents(globalCache.events)
    
    if (filteredEvents.length !== globalCache.events.length) {
      globalCache.events = filteredEvents
      if (mountedRef.current) {
        setEvents(filteredEvents)
      }
      console.log(`🧹 Removidos ${globalCache.events.length - filteredEvents.length} eventos expirados do cache`)
    }
  }, [filterFutureEvents])

  useEffect(() => {
    mountedRef.current = true
    
    // Carrega eventos na montagem
    loadEvents()
    
    // Configura limpeza automática
    const cleanupInterval = setInterval(cleanupExpiredEvents, CLEANUP_INTERVAL)

    return () => {
      mountedRef.current = false
      clearInterval(cleanupInterval)
    }
  }, [loadEvents, cleanupExpiredEvents])

  // Força atualização quando globalCache muda (para outros componentes)
  useEffect(() => {
    const interval = setInterval(() => {
      if (mountedRef.current && globalCache.events !== events) {
        setEvents([...globalCache.events])
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [events])

  return {
    events,
    loading: loading || globalCache.loading,
    loadEvents,
    refreshEvents,
    isCacheValid: () => {
      const now = Date.now()
      return (now - globalCache.lastFetch) < CACHE_DURATION
    },
    cacheSize: globalCache.events.length,
    lastUpdate: new Date(globalCache.lastFetch),
  }
}
