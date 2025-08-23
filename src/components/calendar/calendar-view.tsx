"use client"

import { useState, useMemo } from "react"
import { Calendar, dateFnsLocalizer, Views, View } from "react-big-calendar"
import { format, parse, startOfWeek, getDay } from "date-fns"
import { ptBR } from "date-fns/locale"
import "react-big-calendar/lib/css/react-big-calendar.css"
import { Event, CalendarEvent } from "@/lib/types/events"
import { StatusBadge } from "@/components/badges/event-badges"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react"
import { motion } from "framer-motion"

// Configuração do localizador para português brasileiro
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

// Configuração das mensagens em português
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
  time: 'Horário',
  event: 'Evento',
  noEventsInRange: 'Não há eventos neste período.',
  showMore: (total: number) => `+ ${total} mais`,
}

interface CalendarViewProps {
  events: Event[]
  isLoading?: boolean
  onSelectSlot?: (slotInfo: any) => void
  onSelectEvent?: (event: Event) => void
  onEventUpdate?: () => void
  className?: string
}

export function CalendarView({
  events,
  isLoading = false,
  onSelectSlot,
  onSelectEvent,
  onEventUpdate,
  className
}: CalendarViewProps) {
  const [currentView, setCurrentView] = useState<View>(Views.MONTH)
  const [currentDate, setCurrentDate] = useState(new Date())

  // Converter eventos para o formato do calendário
  const calendarEvents = useMemo<CalendarEvent[]>(() => {
    
    return events.map(event => ({
      id: event.id,
      title: event.nome_popular || event.title,
      start: new Date(event.start_date),
      end: new Date(event.end_date),
      resource: event,
      color: getStatusColor(event.status)
    }))
  }, [events])

  // Cores baseadas no status
  function getStatusColor(status: string): string {
    const colors = {
      'PENDENTE': '#f59e0b',    // amber
      'CONFIRMADO': '#10b981',  // emerald
      'ADIADO': '#f97316',      // orange
      'CANCELADO': '#ef4444',   // red
      'CONCLUIDO': '#6b7280',   // gray
      // Status legados
      'draft': '#6b7280',
      'published': '#10b981',
      'cancelled': '#ef4444',
      'completed': '#6b7280'
    }
    return colors[status as keyof typeof colors] || '#6b7280'
  }

  // Componente customizado para exibir eventos
  const EventComponent = ({ event }: { event: CalendarEvent }) => {
    const eventData = event.resource

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          "p-1 rounded text-xs font-medium text-white cursor-pointer",
          "hover:opacity-90 transition-opacity"
        )}
        style={{ backgroundColor: event.color }}
        onClick={() => onSelectEvent?.(eventData)}
      >
        <div className="flex items-center justify-between">
          <span className="truncate flex-1">{event.title}</span>
          {eventData.turno && (
            <span className="ml-1 text-xs opacity-75">
              {eventData.turno[0]}
            </span>
          )}
        </div>
        {currentView !== Views.MONTH && (
          <div className="text-xs opacity-75 mt-1">
            {eventData.cidade && `📍 ${eventData.cidade}`}
          </div>
        )}
      </motion.div>
    )
  }

  // Toolbar customizada
  const CustomToolbar = ({ label, onNavigate, onView }: any) => {
    return (
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate('PREV')}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate('TODAY')}
          >
            Hoje
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate('NEXT')}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center space-x-2">
          <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-lg font-semibold">{label}</h2>
        </div>

        <div className="flex items-center space-x-1">
          {[
            { view: Views.MONTH, label: 'Mês' },
            { view: Views.WEEK, label: 'Semana' },
            { view: Views.DAY, label: 'Dia' }
          ].map(({ view, label }) => (
            <Button
              key={view}
              variant={currentView === view ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setCurrentView(view)
                onView(view)
              }}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
    )
  }

  // Loading state
  if (isLoading) {
    return (
      <div className={cn("bg-white dark:bg-gray-900 rounded-lg border", className)}>
        <div className="flex items-center justify-center h-96">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            <span className="text-muted-foreground">Carregando eventos...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("bg-white dark:bg-gray-900 rounded-lg border overflow-hidden", className)}>
      <style jsx global>{`
        .rbc-calendar {
          font-family: inherit;
        }
        
        .rbc-header {
          background: transparent;
          border-bottom: 1px solid hsl(var(--border));
          padding: 8px 12px;
          font-weight: 600;
          color: hsl(var(--foreground));
        }
        
        .rbc-date-cell {
          padding: 8px;
          color: hsl(var(--foreground));
        }
        
        .rbc-today {
          background-color: hsl(var(--accent)) !important;
        }
        
        .rbc-off-range-bg {
          background-color: hsl(var(--muted)) !important;
        }
        
        .rbc-event {
          background-color: transparent !important;
          border: none !important;
          padding: 0 !important;
          margin: 1px 0 !important;
        }
        
        .rbc-slot-selection {
          background-color: hsl(var(--primary) / 0.1) !important;
          border: 1px solid hsl(var(--primary)) !important;
        }
        
        .rbc-time-view {
          border: 1px solid hsl(var(--border));
        }
        
        .rbc-time-header {
          border-bottom: 1px solid hsl(var(--border));
        }
        
        .rbc-time-content {
          border-top: none;
        }
        
        .rbc-timeslot-group {
          border-bottom: 1px solid hsl(var(--border));
        }
        
        .rbc-day-slot {
          border-right: 1px solid hsl(var(--border));
        }
      `}</style>
      
      <Calendar
        localizer={localizer}
        events={calendarEvents}
        startAccessor="start"
        endAccessor="end"
        style={{ height: 600 }}
        culture="pt-BR"
        messages={messages}
        view={currentView}
        date={currentDate}
        onNavigate={setCurrentDate}
        onView={setCurrentView}
        onSelectSlot={onSelectSlot}
        onSelectEvent={(event: any) => onSelectEvent?.(event.resource)}
        selectable
        popup
        components={{
          event: EventComponent,
          toolbar: CustomToolbar,
        }}
        step={30}
        showMultiDayTimes
        defaultDate={new Date()}
        formats={{
          dayFormat: (date: any, culture: any, localizer: any) =>
            localizer?.format(date, 'dd', culture) || '',
          dayHeaderFormat: (date: any, culture: any, localizer: any) =>
            localizer?.format(date, 'EEEE, dd/MM', culture) || '',
          dayRangeHeaderFormat: ({ start, end }: any, culture: any, localizer: any) =>
            `${localizer?.format(start, 'dd/MM', culture)} - ${localizer?.format(end, 'dd/MM', culture)}`,
          monthHeaderFormat: (date: any, culture: any, localizer: any) =>
            localizer?.format(date, 'MMMM yyyy', culture) || '',
        }}
      />

      {/* Legenda de cores */}
      <div className="p-4 border-t bg-muted/30">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-muted-foreground">Legenda:</h3>
          <div className="flex items-center space-x-4 text-xs">
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 rounded bg-amber-500"></div>
              <span>Pendente</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 rounded bg-emerald-500"></div>
              <span>Confirmado</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 rounded bg-orange-500"></div>
              <span>Adiado</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 rounded bg-red-500"></div>
              <span>Cancelado</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 rounded bg-gray-500"></div>
              <span>Concluído</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
