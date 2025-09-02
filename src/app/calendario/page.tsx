"use client"

import { useState, useEffect, useCallback, Suspense } from "react"
import { PageHeader } from "@/components/navigation/main-navigation"
import { Button } from "@/components/ui/button"
import { Calendar as BigCalendar, dateFnsLocalizer, View } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { motion } from "framer-motion"
import { MapPin, ChevronLeft, ChevronRight, Download, ExternalLink, Loader2, Calendar as CalendarIcon } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/use-auth"
import { Card } from "@/components/ui/card"
import { Event } from "@/lib/types/events"
import { EventPopup } from "@/components/ui/event-popup"
import { 
  getFutureEvents, 
  exportCalendarToICS, 
  syncWithGoogleCalendar, 
  formatEventForCalendar,
  getEventColor 
} from "@/lib/calendar-utils"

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
  resource?: Event & {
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
  const [isExporting, setIsExporting] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const { toast } = useToast()
  const { user, isAuthenticated } = useAuth()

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
        // Buscar apenas eventos futuros
        const eventsData = await getFutureEvents()
        console.log(`📅 Calendário carregando ${eventsData.length} eventos futuros`)
        
        const formattedEvents: CalendarEvent[] = eventsData.map((event: Event) => 
          formatEventForCalendar(event)
        )
        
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

  // Verificar se há parâmetros de autorização na URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const authStatus = urlParams.get('auth')
    
    if (authStatus === 'success') {
      toast({
        title: "Sucesso",
        description: "Google Calendar autorizado com sucesso! Agora você pode sincronizar seus eventos.",
      })
      // Limpar parâmetro da URL
      window.history.replaceState({}, document.title, window.location.pathname)
    } else if (authStatus === 'denied') {
      toast({
        title: "Autorização negada",
        description: "Você negou o acesso ao Google Calendar. A sincronização não funcionará.",
        variant: "destructive",
      })
      window.history.replaceState({}, document.title, window.location.pathname)
    } else if (authStatus === 'error') {
      toast({
        title: "Erro na autorização",
        description: "Houve um erro durante a autorização do Google Calendar.",
        variant: "destructive",
      })
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [toast])

  const handleSelectEvent = useCallback((event: CalendarEvent) => {
    console.log('Evento selecionado:', event)
    if (event.resource) {
      setSelectedEvent(event.resource)
    }
  }, [])

  const handleClosePopup = useCallback(() => {
    setSelectedEvent(null)
  }, [])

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 p-3 sm:p-4 bg-white rounded-lg border border-gray-100 space-y-3 sm:space-y-0">
        <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 truncate">{label}</h2>
          <div className="flex items-center space-x-1">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate('PREV')}
              className="px-2 sm:px-3"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate('TODAY')}
              className="text-xs sm:text-sm"
            >
              Hoje
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate('NEXT')}
              className="px-2 sm:px-3"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="flex items-center space-x-1 sm:space-x-2">
          <Button 
            variant={currentView === 'month' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => changeView('month')}
            className="text-xs sm:text-sm px-2 sm:px-3"
          >
            Mês
          </Button>
          <Button 
            variant={currentView === 'week' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => changeView('week')}
            className="text-xs sm:text-sm px-2 sm:px-3"
          >
            Semana
          </Button>
          <Button 
            variant={currentView === 'day' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => changeView('day')}
            className="text-xs sm:text-sm px-2 sm:px-3"
          >
            Dia
          </Button>
          <Button 
            variant={currentView === 'agenda' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => changeView('agenda')}
            className="text-xs sm:text-sm px-2 sm:px-3"
          >
            Lista
          </Button>
        </div>
      </div>
    )
  }

  const handleExportICS = useCallback(async () => {
    setIsExporting(true)
    try {
      console.log('🗂️ Iniciando exportação para ICS...')
      
      const response = await fetch('/api/calendar/export/ics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error('Falha ao exportar calendário')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = url
      a.download = `eventos-secti-${new Date().toISOString().split('T')[0]}.ics`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      console.log('✅ Arquivo ICS exportado com sucesso')
      toast({
        title: "Sucesso",
        description: "Calendário exportado para arquivo .ics",
      })
    } catch (error) {
      console.error('❌ Erro ao exportar para ICS:', error)
      toast({
        title: "Erro",
        description: "Não foi possível exportar o calendário.",
        variant: "destructive",
      })
    } finally {
      setIsExporting(false)
    }
  }, [toast])

  const handleSyncGoogle = useCallback(async () => {
    if (!isAuthenticated || !user) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para sincronizar",
        variant: "destructive",
      })
      return
    }

    setIsSyncing(true)
    try {
      console.log('🔄 Iniciando sincronização com Google Calendar...')
      
      const response = await fetch('/api/calendar/sync/google', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-ID': user.id,
        },
        body: JSON.stringify({
          userId: user.id
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        
        // Se requer autorização, redirecionar para autorização
        if (errorData.requiresAuth) {
          const authResponse = await fetch('/api/auth/google-calendar/authorize', {
            headers: {
              'X-User-ID': user.id, // Enviar ID do usuário no header
            }
          })
          if (authResponse.ok) {
            const authData = await authResponse.json()
            if (authData.success && authData.authUrl) {
              window.open(authData.authUrl, '_blank')
              toast({
                title: "Autorização necessária",
                description: "Uma nova aba foi aberta para você autorizar o acesso ao Google Calendar",
              })
              return
            }
          }
          
          toast({
            title: "Autorização necessária",
            description: "Você precisa autorizar o acesso ao Google Calendar primeiro",
            variant: "destructive",
          })
          return
        }
        
        throw new Error(errorData.message || 'Falha ao sincronizar com Google Calendar')
      }

      const result = await response.json()
      console.log('✅ Sincronização concluída:', result)
      
      toast({
        title: "Sucesso",
        description: `${result.synced_count} eventos sincronizados com seu Google Calendar`,
      })
    } catch (error) {
      console.error('❌ Erro ao sincronizar com Google:', error)
      toast({
        title: "Erro",
        description: error instanceof Error ? error.message : "Não foi possível sincronizar com Google Calendar.",
        variant: "destructive",
      })
    } finally {
      setIsSyncing(false)
    }
  }, [toast, isAuthenticated, user])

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
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title="Calendário de Eventos"
        description="Visualize e sincronize eventos com seu calendário pessoal"
        breadcrumb={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Calendário" }
        ]}
        actions={
          <div className="flex flex-col sm:flex-row gap-2">
            <Button 
              variant="outline" 
              onClick={handleExportICS}
              disabled={isExporting}
              size="sm"
              className="w-full sm:w-auto"
            >
              {isExporting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Download className="h-4 w-4 mr-2" />
              )}
              <span className="hidden sm:inline">
                {isExporting ? 'Exportando...' : 'Exportar .ics'}
              </span>
              <span className="sm:hidden">
                {isExporting ? 'Exportando...' : 'Exportar'}
              </span>
            </Button>
            <Button 
              variant="outline" 
              onClick={handleSyncGoogle}
              disabled={isSyncing}
              size="sm"
              className="w-full sm:w-auto"
            >
              {isSyncing ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <CalendarIcon className="h-4 w-4 mr-2" />
              )}
              <span className="hidden sm:inline">
                {isSyncing ? 'Sincronizando...' : 'Sincronizar Google'}
              </span>
              <span className="sm:hidden">
                {isSyncing ? 'Sync...' : 'Google'}
              </span>
            </Button>
          </div>
        }
      />

      {/* Event Popup */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="relative">
            <EventPopup 
              event={selectedEvent} 
              onClose={handleClosePopup}
              className="shadow-2xl animate-in zoom-in-95 duration-200"
            />
            <button
              onClick={handleClosePopup}
              className="absolute -top-2 -right-2 w-6 h-6 bg-white rounded-full shadow-lg flex items-center justify-center text-gray-400 hover:text-gray-600 border-2 border-gray-100"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Calendário */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-xl border border-gray-100 overflow-hidden"
        style={{ height: window.innerWidth < 768 ? '500px' : '700px' }}
      >
        <BigCalendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%', padding: window.innerWidth < 768 ? '10px' : '20px' }}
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
            weekdayFormat: window.innerWidth < 768 ? 'eee' : 'eeee'
          }}
        />
      </motion.div>
    </div>
  )
}
