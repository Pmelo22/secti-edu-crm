'use client'

import { useState, useEffect, useRef } from 'react'
import { getEventsWithLocations, type Event } from '@/lib/client-queries'

export function useEventsCache() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const hasLoaded = useRef(false)

  const filterFutureEvents = (eventsList: Event[]): Event[] => {
    const now = new Date()
    return eventsList.filter(event => {
      const eventEndDate = new Date(event.end_date)
      return eventEndDate > now // Evento que ainda não terminou
    })
  }

  const loadEvents = async () => {
    if (hasLoaded.current) return
    
    try {
      setLoading(true)
      hasLoaded.current = true
      
      // Carrega os eventos (que já vem filtrados para eventos que ainda não terminaram pela query)
      const eventsWithLocations = await getEventsWithLocations()
      
      // Aplica filtro adicional no cliente como garantia (eventos que ainda não terminaram)
      const activeEvents = filterFutureEvents(eventsWithLocations)
      setEvents(activeEvents)
    } catch (error) {
      console.error("Error loading events with locations:", error)
      setEvents([])
      hasLoaded.current = false // Permite tentar novamente em caso de erro
    } finally {
      setLoading(false)
    }
  }

  // Função para recarregar eventos e filtrar novamente
  const refreshEvents = async () => {
    hasLoaded.current = false
    await loadEvents()
  }

  useEffect(() => {
    loadEvents()
    
    // Configura um intervalo para verificar e remover eventos passados a cada 10 minutos
    const interval = setInterval(() => {
      setEvents(currentEvents => {
        const filteredEvents = filterFutureEvents(currentEvents)
        
        // Se algum evento foi removido, log para debug
        if (filteredEvents.length !== currentEvents.length) {
          console.log(`Removidos ${currentEvents.length - filteredEvents.length} eventos expirados do cache`)
        }
        
        return filteredEvents
      })
    }, 10 * 60 * 1000) // 10 minutos

    return () => clearInterval(interval)
  }, [])

  return {
    events,
    loading,
    loadEvents,
    refreshEvents
  }
}
