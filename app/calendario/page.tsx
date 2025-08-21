"use client"

import { useState, useEffect, Suspense } from "react"
import { PageHeader } from "@/components/navigation/main-navigation"
import { Button } from "@/components/ui/button"
import { CalendarView } from "@/components/calendar/calendar-view"
import { Calendar as CalendarIcon, Download, ExternalLink, Settings } from "lucide-react"
import { Event } from "@/lib/client-queries"
import { getAllActiveEvents } from "@/lib/client-queries"
import { useToast } from "@/hooks/use-toast"
import { Card } from "@/components/ui/card"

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
  const [events, setEvents] = useState<Event[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const { toast } = useToast()

  // Carregar eventos do banco de dados
  useEffect(() => {
    async function loadEvents() {
      try {
        setIsLoading(true)
        
        const data = await getAllActiveEvents()
        
        
        setEvents(data)
      } catch (error) {
        console.error('❌ Erro ao carregar eventos no calendário:', error)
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

  const handleSelectEvent = (event: any) => {
    // Converter o evento para o tipo correto
    const convertedEvent = event as Event
    setSelectedEvent(convertedEvent)
    toast({
      title: convertedEvent.title,
      description: `${convertedEvent.location} - ${new Date(convertedEvent.start_date).toLocaleDateString('pt-BR')}`,
    })
  }

  // Função preparada para sincronização com Google Calendar (será implementada futuramente)
  const handleSyncToGoogleCalendar = async (event: Event) => {
    toast({
      title: "Funcionalidade em desenvolvimento",
      description: "A sincronização com Google Calendar será disponibilizada em breve.",
    })
    
    // TODO: Implementar integração com Google Calendar API
    // - Autenticação OAuth2 do Google
    // - Criar evento no Google Calendar
    // - Sincronizar alterações bidirecionalmente
  }

  // Função para exportar calendário (preparação para integração)
  const handleExportCalendar = async () => {
    toast({
      title: "Funcionalidade em desenvolvimento", 
      description: "A exportação de calendário será disponibilizada em breve.",
    })
    
    // TODO: Implementar exportação para .ics
    // - Gerar arquivo .ics com todos os eventos
    // - Permitir importação em qualquer aplicativo de calendário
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
                📍 {selectedEvent.location} • 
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

      {/* Calendário - Ajustado para caber na tela */}
      <div className="bg-white rounded-lg border shadow-sm">
        <style jsx global>{`
          .rbc-calendar {
            height: calc(100vh - 280px) !important;
            min-height: 600px !important;
            max-height: 700px !important;
          }
          .rbc-month-view {
            height: 100% !important;
          }
          .rbc-date-cell {
            min-height: 80px !important;
            padding: 4px !important;
          }
          .rbc-month-row {
            min-height: 80px !important;
          }
          .rbc-day-bg {
            min-height: 80px !important;
          }
          .rbc-event {
            font-size: 10px !important;
            padding: 1px 3px !important;
            margin: 1px 0 !important;
            border-radius: 3px !important;
            line-height: 1.1 !important;
          }
          .rbc-event-content {
            line-height: 1.1 !important;
          }
          .rbc-month-view .rbc-event {
            border-radius: 3px !important;
            border: none !important;
          }
          .rbc-show-more {
            font-size: 9px !important;
            color: #6b7280 !important;
            background: #f3f4f6 !important;
            border-radius: 3px !important;
            padding: 1px 4px !important;
            margin-top: 1px !important;
          }
          .rbc-month-view .rbc-date-cell {
            font-size: 12px !important;
            font-weight: 500 !important;
          }
        `}</style>
        <CalendarView
          events={events as any}
          isLoading={isLoading}
          onSelectEvent={handleSelectEvent}
          className="p-4"
        />
      </div>
    </div>
  )
}
