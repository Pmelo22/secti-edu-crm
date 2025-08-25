"use client"

import { useEffect, useState, useCallback, useMemo } from 'react'
import { Calendar, dateFnsLocalizer, View } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Button } from "@/components/ui/button"
import { MapPin, ChevronLeft, ChevronRight } from "lucide-react"
import { getAllActiveEvents, type Event } from "@/lib/client-queries"
import { useResponsive } from "@/hooks/use-responsive"

// Configurar localizer com date-fns (mais leve que moment.js)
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
  resource?: {
    description?: string | null
    location?: string | null
    participants: number
    category: string
    color: string
  }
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
  noEventsInRange: 'Não há eventos neste período',
  showMore: (total: number) => `+ Ver mais (${total})`
}

export function FullCalendarComponent() {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [currentView, setCurrentView] = useState<View>('week')
  const [currentDate, setCurrentDate] = useState(new Date())
  
  // Use responsive hook for better mobile experience
  const { isMobile, isTablet, width } = useResponsive()

  // Adjust default view based on screen size
  useEffect(() => {
    if (isMobile) {
      setCurrentView('agenda')
    } else if (isTablet) {
      setCurrentView('week')
    }
  }, [isMobile, isTablet])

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

  // Memoizar transformação de eventos para evitar recalcular
  const transformEvents = useCallback((eventsData: Event[]): CalendarEvent[] => {
    return eventsData.map((event) => {
      const color = categoryColors[event.category?.cor as keyof typeof categoryColors] || categoryColors.blue
      
      return {
        id: event.id,
        title: event.title,
        start: new Date(event.start_date),
        end: new Date(event.end_date),
        resource: {
          description: event.description,
          location: event.local_texto,
          participants: event.current_participants || 0,
          category: event.category?.nome || 'Geral',
          color: color
        }
      }
    })
  }, [categoryColors])

  useEffect(() => {
    let isMounted = true

    async function loadEvents() {
      try {
        const eventsData = await getAllActiveEvents()
        console.log(`📅 FullCalendar loading ${eventsData.length} events`)
        
        if (isMounted) {
          const formattedEvents = transformEvents(eventsData)
          console.log(`📅 FullCalendar formatted ${formattedEvents.length} events for display`)
          setEvents(formattedEvents)
        }
      } catch (error) {
        console.error("Error loading calendar events:", error)
        if (isMounted) {
          setEvents([])
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadEvents()

    return () => {
      isMounted = false
    }
  }, [transformEvents])

  const handleSelectEvent = useCallback((event: CalendarEvent) => {
    console.log('Event selected:', event)
    // Aqui você pode abrir um modal com detalhes do evento
  }, [])

  const EventComponent = useCallback(({ event }: { event: CalendarEvent }) => (
    <div className="p-1 h-full overflow-hidden">
      <div className="font-medium text-xs truncate text-white">
        {event.title}
      </div>
      {event.resource?.location && (
        <div className="text-xs opacity-80 flex items-center text-white truncate">
          <MapPin className="h-2 w-2 mr-1" />
          {event.resource.location}
        </div>
      )}
    </div>
  ), [])

  const eventStyleGetter = useCallback((event: CalendarEvent) => {
    const backgroundColor = event.resource?.color || categoryColors.blue
    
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

  const CustomToolbar = useCallback(({ onNavigate, onView, view, localizer, label }: any) => {
    const navigate = (action: 'PREV' | 'NEXT' | 'TODAY') => {
      onNavigate(action)
    }

    const changeView = (newView: View) => {
      setCurrentView(newView)
      onView(newView)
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
        
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <Button 
            variant={currentView === 'week' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => changeView('week')}
            className="flex-1 sm:flex-none text-xs sm:text-sm"
          >
            <span className="hidden sm:inline">Semana</span>
            <span className="sm:hidden">Sem</span>
          </Button>
          <Button 
            variant={currentView === 'agenda' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => changeView('agenda')}
            className="flex-1 sm:flex-none text-xs sm:text-sm"
          >
            Lista
          </Button>
          <Button 
            variant={currentView === 'month' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => changeView('month')}
            className="flex-1 sm:flex-none text-xs sm:text-sm hidden sm:block"
          >
            Mês
          </Button>
        </div>
      </div>
    )
  }, [currentView])

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
        <div className="h-96 bg-gray-100 rounded-xl"></div>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Calendar */}
      <div
        className="bg-white rounded-xl border border-gray-100 overflow-hidden"
        style={{ 
          height: isMobile ? '400px' : isTablet ? '500px' : '600px'
        }}
      >
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ 
            height: '100%', 
            padding: isMobile ? '10px' : '20px' 
          }}
          view={currentView}
          onView={setCurrentView}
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
export default FullCalendarComponent
