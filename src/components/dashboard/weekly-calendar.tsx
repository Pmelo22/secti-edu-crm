"use client"

import { useEffect, useState, useCallback, useMemo } from 'react'
import { Calendar, dateFnsLocalizer, View } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay, startOfDay, endOfDay, addDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react"
import { getAllActiveEvents, type Event } from "@/lib/client-queries"
import { useResponsive } from "@/hooks/use-responsive"
import { EventPopup } from "@/components/ui/event-popup"

// Configurar localizer com date-fns
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales: {
    'pt-BR': ptBR,
  },
})

interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  resource: Event
}

const messages = {
  allDay: 'Dia todo',
  previous: 'Anterior',
  next: 'Próximo',
  today: 'Hoje',
  month: 'Mês',
  week: 'Semana',
  day: 'Dia',
  agenda: 'Agenda',
  date: 'Data',
  time: 'Hora',
  event: 'Evento',
  noEventsInRange: 'Não há eventos nesta semana',
  showMore: (total: number) => `+ Ver mais (${total})`
}

export function WeeklyCalendar() {
  const [allEvents, setAllEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [currentDate, setCurrentDate] = useState(new Date())
  
  const { isMobile, isTablet } = useResponsive()

  const categoryColors = useMemo(() => ({
    'blue': '#3B82F6',
    'green': '#10B981',
    'purple': '#8B5CF6',
    'orange': '#F59E0B',
    'red': '#EF4444',
    'yellow': '#EAB308',
    'pink': '#EC4899',
    'indigo': '#6366F1',
  }), [])

  // Carregar todos os eventos uma única vez
  useEffect(() => {
    let isMounted = true

    async function loadAllEvents() {
      try {
        setLoading(true)
        const eventsData = await getAllActiveEvents()
        console.log(`📅 Dashboard Weekly Calendar: Carregados ${eventsData.length} eventos totais`)
        
        if (isMounted) {
          setAllEvents(eventsData)
        }
      } catch (error) {
        console.error("Erro ao carregar eventos:", error)
        if (isMounted) {
          setAllEvents([])
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadAllEvents()

    return () => {
      isMounted = false
    }
  }, [])

  // Filtrar eventos para a semana atual baseado no currentDate
  const weeklyEvents = useMemo(() => {
    if (!allEvents.length) return []

    // Usar fuso horário de Fortaleza para calcular a semana
    const timeZone = 'America/Fortaleza'
    
    // Converter currentDate para o fuso de Fortaleza
    const currentInFortaleza = new Date(currentDate.toLocaleString("en-US", {timeZone}))
    
    // Calcular início da semana (segunda-feira)
    const dayOfWeek = currentInFortaleza.getDay()
    const startOfWeek = new Date(currentInFortaleza)
    const daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1
    startOfWeek.setDate(currentInFortaleza.getDate() - daysToSubtract)
    startOfWeek.setHours(0, 0, 0, 0)
    
    // Calcular fim da semana (domingo)
    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(startOfWeek.getDate() + 6)
    endOfWeek.setHours(23, 59, 59, 999)

    // Filtrar eventos da semana
    const filtered = allEvents.filter((event: Event) => {
      const eventDate = new Date(event.start_date)
      return eventDate >= startOfWeek && eventDate <= endOfWeek
    })

    console.log(`📅 Dashboard Weekly Calendar: ${filtered.length} eventos na semana ${startOfWeek.toLocaleDateString('pt-BR')} - ${endOfWeek.toLocaleDateString('pt-BR')}`)
    
    return filtered
  }, [allEvents, currentDate])

  // Transformar eventos para o formato do calendário
  const calendarEvents = useMemo((): CalendarEvent[] => {
    return weeklyEvents.map((event: Event) => ({
      id: event.id,
      title: event.title,
      start: new Date(event.start_date),
      end: new Date(event.end_date),
      resource: event
    }))
  }, [weeklyEvents])

  const handleSelectEvent = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event.resource)
  }, [])

  const handleClosePopup = useCallback(() => {
    setSelectedEvent(null)
  }, [])

  const EventComponent = useCallback(({ event }: { event: CalendarEvent }) => (
    <div className="p-1 h-full overflow-hidden">
      <div className="font-medium text-xs truncate text-white">
        {event.title}
      </div>
      {event.resource.local_texto && (
        <div className="text-xs opacity-80 flex items-center text-white truncate">
          <MapPin className="h-2 w-2 mr-1" />
          {event.resource.local_texto}
        </div>
      )}
    </div>
  ), [])

  const eventStyleGetter = useCallback((event: CalendarEvent) => {
    const backgroundColor = event.resource.category?.cor || categoryColors.blue
    
    return {
      style: {
        backgroundColor,
        borderRadius: '6px',
        border: 'none',
        color: 'white',
        fontSize: '12px',
        padding: '2px 4px'
      }
    }
  }, [categoryColors])

  const CustomToolbar = useCallback(({ onNavigate, localizer, label }: any) => {
    const navigate = (action: 'PREV' | 'NEXT' | 'TODAY') => {
      let newDate = new Date(currentDate)
      
      if (action === 'PREV') {
        newDate.setDate(currentDate.getDate() - 7)
      } else if (action === 'NEXT') {
        newDate.setDate(currentDate.getDate() + 7)
      } else if (action === 'TODAY') {
        newDate = new Date()
      }
      
      setCurrentDate(newDate)
      onNavigate(action)
    }

    return (
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4 p-3 sm:p-4 bg-white rounded-lg border border-gray-100">
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900">{label}</h2>
          <div className="flex items-center space-x-1">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate('PREV')}
              className="h-8 w-8 p-0 sm:h-auto sm:w-auto sm:px-3"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:ml-1 sm:inline">Anterior</span>
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate('TODAY')}
              className="text-xs sm:text-sm px-2 sm:px-3"
            >
              Hoje
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate('NEXT')}
              className="h-8 w-8 p-0 sm:h-auto sm:w-auto sm:px-3"
            >
              <ChevronRight className="h-4 w-4" />
              <span className="hidden sm:mr-1 sm:inline">Próximo</span>
            </Button>
          </div>
        </div>
        
        <div className="text-sm text-gray-500">
          Semana atual • {calendarEvents.length} evento{calendarEvents.length !== 1 ? 's' : ''}
        </div>
      </div>
    )
  }, [currentDate, calendarEvents.length])

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
        <div className="h-96 bg-gray-100 rounded-xl"></div>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 relative">
      {/* Popup de evento */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="relative">
            <EventPopup 
              event={selectedEvent} 
              onClose={handleClosePopup}
              className="shadow-2xl animate-in zoom-in-95 duration-200"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={handleClosePopup}
              className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full bg-white border-2"
            >
              ×
            </Button>
          </div>
        </div>
      )}

      {/* Calendar */}
      <div
        className="bg-white rounded-xl border border-gray-100 overflow-hidden"
        style={{ 
          height: isMobile ? '400px' : isTablet ? '500px' : '600px'
        }}
      >
        <Calendar
          localizer={localizer}
          events={calendarEvents}
          startAccessor="start"
          endAccessor="end"
          style={{ 
            height: '100%', 
            padding: isMobile ? '10px' : '20px' 
          }}
          view="week"
          date={currentDate}
          onNavigate={setCurrentDate}
          onSelectEvent={handleSelectEvent}
          selectable={false}
          popup
          messages={messages}
          eventPropGetter={eventStyleGetter}
          components={{
            event: EventComponent,
            toolbar: CustomToolbar
          }}
          min={new Date(2025, 0, 1, 9, 0, 0)} // 9:00 AM
          max={new Date(2025, 0, 1, 21, 0, 0)} // 9:00 PM
          step={isMobile ? 60 : 180} // 1 hour on mobile, 3 hours on desktop
          timeslots={1}
          formats={{
            timeGutterFormat: isMobile ? 'HH' : 'HH:mm',
            eventTimeRangeFormat: ({ start, end }, culture, localizer) =>
              localizer?.format(start, isMobile ? 'HH:mm' : 'HH:mm', culture) + 
              (isMobile ? '' : ' - ' + localizer?.format(end, 'HH:mm', culture)),
            dayFormat: isMobile ? 'dd/MM' : 'EEE dd/MM',
            dayHeaderFormat: isMobile ? 'dd/MM' : 'EEEE, dd \'de\' MMMM',
            dayRangeHeaderFormat: ({ start, end }, culture, localizer) =>
              isMobile ? 
                localizer?.format(start, 'dd/MM', culture) + ' - ' + localizer?.format(end, 'dd/MM', culture) :
                localizer?.format(start, 'dd \'de\' MMMM', culture) + ' - ' + localizer?.format(end, 'dd \'de\' MMMM', culture)
          }}
          culture="pt-BR"
        />
      </div>
    </div>
  )
}

// Export default para lazy loading
export default WeeklyCalendar
