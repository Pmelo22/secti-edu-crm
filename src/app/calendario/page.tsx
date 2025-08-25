"use client"

import { useState, useEffect, useCallback, Suspense } from "react"
import { PageHeader } from "@/components/navigation/main-navigation"
import { Button } from "@/components/ui/button"
import { Calendar, dateFnsLocalizer, View } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { motion } from "framer-motion"
import { MapPin, ChevronLeft, ChevronRight, Download, ExternalLink, Settings } from "lucide-react"
import { getWeeklyEvents, getAllActiveEvents, type Event } from "@/lib/client-queries"
import { useToast } from "@/hooks/use-toast"
import { Card } from "@/components/ui/card"

// Configurar date-fns para português
const locales = {
  'pt-BR': ptBR,
}

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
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
export default function CalendarioPage() {
  return (
    <Suspense fallback={
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    }>
      <CalendarioContent />
    </Suspense>
  )
}

function CalendarioContent() {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentView, setCurrentView] = useState<View>('month')
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const { toast } = useToast()

  const categoryColors: { [key: string]: string } = {
    'blue': '#3B82F6',
    'green': '#10B981',
    'purple': '#8B5CF6',
    'orange': '#F59E0B',
    'red': '#EF4444',
    'yellow': '#EAB308',
    'pink': '#EC4899',
    'indigo': '#6366F1',
  }

  useEffect(() => {
    async function loadEvents() {
      try {
        // Usar getAllActiveEvents para mostrar todos os eventos
        const eventsData = await getAllActiveEvents()
        console.log(`📅 Calendário carregando ${eventsData.length} eventos`)
        
        const formattedEvents: CalendarEvent[] = eventsData.map((event: Event) => {
          const color = event.category?.cor || '#3B82F6'
          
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
        
        console.log(`📅 Calendário formatou ${formattedEvents.length} eventos para exibição`)
        setEvents(formattedEvents)
      } catch (error) {
        console.error("Erro ao carregar eventos do calendário:", error)
        toast({
          title: "Erro",
          description: "Não foi possível carregar os eventos.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadEvents()
  }, [toast])

  const handleSelectEvent = useCallback((event: CalendarEvent) => {
    console.log('Evento selecionado:', event)
    setSelectedEvent(event as any)
    toast({
      title: event.title,
      description: `${event.resource?.location} - ${event.start.toLocaleDateString('pt-BR')}`,
    })
  }, [toast])

  const EventComponent = ({ event }: { event: CalendarEvent }) => (
    <div className="p-1 h-full overflow-hidden">
      <div className="font-medium text-xs truncate text-white">
        {event.title}
      </div>
      {event.resource?.location && currentView !== 'month' && (
        <div className="text-xs opacity-80 flex items-center text-white truncate">
          <MapPin className="h-2 w-2 mr-1" />
          {event.resource.location}
        </div>
      )}
    </div>
  )

  const eventStyleGetter = (event: CalendarEvent) => {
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
  }

  const CustomToolbar = ({ onNavigate, onView, views, view, localizer, label }: any) => {
    const navigate = (action: 'PREV' | 'NEXT' | 'TODAY') => {
      onNavigate(action)
    }

    const changeView = (newView: View) => {
      setCurrentView(newView)
      onView(newView)
    }

    return (
      <div className="flex items-center justify-between mb-4 p-4 bg-white rounded-lg border border-gray-100">
        <div className="flex items-center space-x-4">
          <h2 className="text-xl font-semibold text-gray-900">{label}</h2>
          <div className="flex items-center space-x-1">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate('PREV')}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate('TODAY')}
            >
              Hoje
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate('NEXT')}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button 
            variant={currentView === 'month' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => changeView('month')}
          >
            Mês
          </Button>
          <Button 
            variant={currentView === 'week' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => changeView('week')}
          >
            Semana
          </Button>
          <Button 
            variant={currentView === 'day' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => changeView('day')}
          >
            Dia
          </Button>
          <Button 
            variant={currentView === 'agenda' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => changeView('agenda')}
          >
            Lista
          </Button>
        </div>
      </div>
    )
  }

  // Função preparada para sincronização com Google Calendar
  const handleSyncToGoogleCalendar = async (event: Event) => {
    toast({
      title: "Funcionalidade em desenvolvimento",
      description: "A sincronização com Google Calendar será disponibilizada em breve.",
    })
  }

  // Função para exportar calendário
  const handleExportCalendar = async () => {
    toast({
      title: "Funcionalidade em desenvolvimento", 
      description: "A exportação de calendário será disponibilizada em breve.",
    })
  }

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-96 bg-gray-100 rounded-xl"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <PageHeader
        title="Calendário de Eventos"
        description="Visualize e sincronize eventos com seu calendário pessoal"
        breadcrumb={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Calendário" }
        ]}
        actions={
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={handleExportCalendar}
              disabled
            >
              <Download className="h-4 w-4 mr-2" />
              Exportar .ics
            </Button>
            <Button 
              variant="outline" 
              onClick={() => handleSyncToGoogleCalendar(selectedEvent!)}
              disabled={!selectedEvent}
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Sync Google
            </Button>
            <Button 
              variant="outline"
              disabled
            >
              <Settings className="h-4 w-4 mr-2" />
              Perfis da Equipe
            </Button>
          </div>
        }
      />

      {/* Evento selecionado */}
      {selectedEvent && (
        <Card className="p-4 bg-yellow-50 border-yellow-200">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-medium text-yellow-900">{selectedEvent.title}</h3>
              <p className="text-sm text-yellow-800 mt-1">
                📍 {selectedEvent.local_texto} • 
                📅 {new Date(selectedEvent.start_date).toLocaleDateString('pt-BR')} • 
                ⏰ {new Date(selectedEvent.start_date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
              </p>
              {selectedEvent.description && (
                <p className="text-sm text-yellow-700 mt-2">{selectedEvent.description}</p>
              )}
            </div>
            <Button 
              size="sm"
              variant="outline"
              onClick={() => handleSyncToGoogleCalendar(selectedEvent)}
              disabled
            >
              <ExternalLink className="h-3 w-3 mr-1" />
              Sync
            </Button>
          </div>
        </Card>
      )}

      {/* Calendário */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-xl border border-gray-100 overflow-hidden"
        style={{ height: '700px' }}
      >
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%', padding: '20px' }}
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
          step={180} // 3 hours
          timeslots={1}
          formats={{
            timeGutterFormat: 'HH:mm',
            eventTimeRangeFormat: ({ start, end }, culture, localizer) =>
              localizer?.format(start, 'HH:mm', culture) + ' - ' + localizer?.format(end, 'HH:mm', culture),
            dayFormat: 'eee dd/MM',
            dayHeaderFormat: 'eeee, dd \'de\' MMMM',
            dayRangeHeaderFormat: ({ start, end }, culture, localizer) =>
              localizer?.format(start, 'dd \'de\' MMMM', culture) + ' - ' + localizer?.format(end, 'dd \'de\' MMMM', culture),
            monthHeaderFormat: 'MMMM \'de\' yyyy',
            weekdayFormat: 'eeee'
          }}
        />
      </motion.div>
    </div>
  )
}
