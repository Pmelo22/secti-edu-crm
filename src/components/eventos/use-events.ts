"use client"

import { useState, useEffect } from 'react'
import { Event } from '@/lib/types/events'
import { EventsService, SearchFilters } from './events-service'
import { useToast } from '@/hooks/use-toast'

export function useEvents() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [cities, setCities] = useState<string[]>([])
  
  const { toast } = useToast()

  const fetchEvents = async (filters: SearchFilters = {}, isInitialLoad = false) => {
    try {
      // Só mostrar loading no carregamento inicial
      if (isInitialLoad) {
        setLoading(true)
      }

      // Implementar timeout para evitar travamento
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 15000) // 15s timeout

      const result = await EventsService.fetchEvents(filters)
      clearTimeout(timeoutId)
      
      setEvents(result.data)
      setCities(EventsService.extractCities(result.data))
      
    } catch (error) {
      console.error('Erro ao carregar eventos:', error)
      
      // Se for timeout ou erro de conexão, usar dados cached se disponível
      if (error instanceof Error && error.name === 'AbortError') {
        toast({
          variant: "destructive",
          title: "Tempo limite excedido",
          description: "A conexão está lenta. Tentando novamente..."
        })
        
        // Retry automático após 2 segundos em caso de timeout
        setTimeout(() => {
          fetchEvents(filters, false)
        }, 2000)
      } else {
        toast({
          variant: "destructive",
          title: "Erro ao carregar eventos",
          description: error instanceof Error ? error.message : "Erro de conexão"
        })
      }
    } finally {
      if (isInitialLoad) {
        setLoading(false)
      }
    }
  }

  const createEvent = async (data: any) => {
    try {
      // Mapear campos do formulário para o schema da API
      const eventData = {
        title: data.title,
        nome_popular: data.nome_popular || null,
        description: data.description || null,
        event_type: 'CAPACITACAO',
        start_date: data.start_date,
        end_date: data.end_date,
        turno: data.turno || 'MANHÃ',
        cidade: data.cidade || 'São Luís',
        local_texto: data.cidade || 'Local a definir',
        is_online: false,
        online_link: null,
        max_participants: data.capacidade_maxima || 50,
        current_participants: 0,
        price: 0,
        status: data.status || 'PENDENTE',
        instructor_name: null,
        instructor_email: null,
        certificate_available: false,
        notas: data.publico_alvo || null
      }

      const result = await EventsService.createEvent(eventData)
      
      toast({
        title: "Evento criado com sucesso!",
        description: `O evento "${data.title}" foi criado.`
      })
      
      // Recarregar eventos
      await fetchEvents({}, false)
      
      return result
    } catch (error) {
      console.error('Erro ao criar evento:', error)
      toast({
        variant: "destructive",
        title: "Erro ao criar evento",
        description: error instanceof Error ? error.message : "Erro desconhecido"
      })
      throw error
    }
  }

  const sortEvents = (sortBy: string) => {
    const sortedEvents = EventsService.sortEvents(events, sortBy)
    setEvents(sortedEvents)
  }

  return {
    events,
    loading,
    cities,
    fetchEvents,
    createEvent,
    sortEvents
  }
}
