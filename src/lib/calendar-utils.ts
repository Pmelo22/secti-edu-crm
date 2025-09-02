/**
 * Utilitários para funcionalidades do calendário
 */

import { Event } from '@/lib/types/events'

/**
 * Busca eventos futuros
 */
export async function getFutureEvents(): Promise<Event[]> {
  try {
    const response = await fetch('/api/events/future')
    const data = await response.json()
    
    if (!data.success) {
      throw new Error(data.error || 'Erro ao buscar eventos futuros')
    }
    
    return data.data
  } catch (error) {
    console.error('Erro ao buscar eventos futuros:', error)
    throw error
  }
}

/**
 * Exporta calendário em formato ICS
 */
export async function exportCalendarToICS(): Promise<void> {
  try {
    const response = await fetch('/api/calendar/export/ics')
    
    if (!response.ok) {
      throw new Error('Erro ao exportar calendário')
    }
    
    // Criar link de download
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'eventos-secti.ics'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Erro ao exportar calendário:', error)
    throw error
  }
}

/**
 * Sincroniza eventos com Google Calendar
 */
export async function syncWithGoogleCalendar(): Promise<{
  success: boolean
  message: string
  results: any
}> {
  try {
    const response = await fetch('/api/calendar/sync/google', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        calendarId: 'primary' // Calendário principal do usuário
      })
    })
    
    const data = await response.json()
    
    if (!data.success) {
      throw new Error(data.error || 'Erro na sincronização')
    }
    
    return data
  } catch (error) {
    console.error('Erro na sincronização com Google Calendar:', error)
    throw error
  }
}

/**
 * Filtra apenas eventos futuros de uma lista
 */
export function filterFutureEvents(events: Event[]): Event[] {
  const now = new Date()
  return events.filter(event => new Date(event.start_date) >= now)
}

/**
 * Formata evento para exibição no calendário
 */
export function formatEventForCalendar(event: Event) {
  return {
    id: event.id,
    title: event.title,
    start: new Date(event.start_date),
    end: new Date(event.end_date),
    resource: {
      ...event,
      color: getEventColor(event)
    }
  }
}

/**
 * Retorna cor do evento baseado no status
 */
export function getEventColor(event: Event): string {
  const colors = {
    'PENDENTE': '#f59e0b',    // amber
    'CONFIRMADO': '#10b981',  // emerald
    'ADIADO': '#f97316',      // orange
    'CANCELADO': '#ef4444',   // red
    'CONCLUIDO': '#6b7280'    // gray
  }
  
  // Priorizar cor da categoria se disponível
  if (event.category?.cor) {
    return event.category.cor
  }
  
  return colors[event.status as keyof typeof colors] || '#6b7280'
}

/**
 * Gera URL do Google Calendar para criar evento
 */
export function generateGoogleCalendarURL(event: Event): string {
  const baseURL = 'https://calendar.google.com/calendar/render'
  const params = new URLSearchParams()
  
  // Formatar datas
  const startDate = new Date(event.start_date)
  const endDate = new Date(event.end_date)
  
  if (event.hora_inicio) {
    const [hours, minutes] = event.hora_inicio.split(':')
    startDate.setHours(parseInt(hours), parseInt(minutes))
  }
  
  if (event.hora_fim) {
    const [hours, minutes] = event.hora_fim.split(':')
    endDate.setHours(parseInt(hours), parseInt(minutes))
  }
  
  // Construir parâmetros
  params.set('action', 'TEMPLATE')
  params.set('text', event.title)
  params.set('dates', `${formatDateForGoogle(startDate)}/${formatDateForGoogle(endDate)}`)
  
  if (event.description) {
    params.set('details', event.description)
  }
  
  if (event.local_texto || event.cidade) {
    const location = [event.local_texto, event.cidade].filter(Boolean).join(', ')
    params.set('location', location)
  }
  
  return `${baseURL}?${params.toString()}`
}

/**
 * Formata data para URL do Google Calendar
 */
function formatDateForGoogle(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
}

/**
 * Verifica se o evento é hoje
 */
export function isEventToday(event: Event): boolean {
  const today = new Date()
  const eventDate = new Date(event.start_date)
  
  return (
    today.getFullYear() === eventDate.getFullYear() &&
    today.getMonth() === eventDate.getMonth() &&
    today.getDate() === eventDate.getDate()
  )
}

/**
 * Verifica se o evento é esta semana
 */
export function isEventThisWeek(event: Event): boolean {
  const today = new Date()
  const eventDate = new Date(event.start_date)
  
  const startOfWeek = new Date(today)
  startOfWeek.setDate(today.getDate() - today.getDay())
  startOfWeek.setHours(0, 0, 0, 0)
  
  const endOfWeek = new Date(startOfWeek)
  endOfWeek.setDate(startOfWeek.getDate() + 6)
  endOfWeek.setHours(23, 59, 59, 999)
  
  return eventDate >= startOfWeek && eventDate <= endOfWeek
}

/**
 * Agrupa eventos por data
 */
export function groupEventsByDate(events: Event[]): { [key: string]: Event[] } {
  return events.reduce((groups, event) => {
    const date = new Date(event.start_date).toISOString().split('T')[0]
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(event)
    return groups
  }, {} as { [key: string]: Event[] })
}
