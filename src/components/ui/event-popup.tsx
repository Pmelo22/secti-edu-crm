"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowRight, Calendar, Clock, MapPin, Tag, User } from "lucide-react"
import { type Event } from "@/lib/types/events"

interface EventPopupProps {
  event: Event | {
    id: string
    title: string
    start_date: string
    local_texto: string
    category?: {
      nome: string
      cor: string
    } | null
    description?: string | null
    instructor_name?: string | null
    current_participants?: number
    max_participants?: number | null
  }
  onClose?: () => void
  className?: string
}

export function EventPopup({ event, onClose, className = "" }: EventPopupProps) {
  const router = useRouter()

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    
    return {
      date: date.toLocaleDateString('pt-BR', { 
        timeZone: 'America/Fortaleza',
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      time: date.toLocaleTimeString('pt-BR', { 
        timeZone: 'America/Fortaleza',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  }

  const handleGoToEvent = () => {
    router.push(`/eventos/${event.id}`)
  }

  const { date, time } = formatDate(event.start_date)

  return (
    <Card className={`p-4 max-w-sm bg-white shadow-xl border-0 ${className}`}>
      <div className="space-y-3">
        {/* Título e Categoria */}
        <div className="flex items-start justify-between">
          <h3 className="font-semibold text-gray-900 leading-tight text-sm">
            {event.title}
          </h3>
          {event.category && (
            <div 
              className="w-3 h-3 rounded-full ml-2 mt-1 flex-shrink-0"
              style={{ backgroundColor: event.category.cor }}
              title={event.category.nome}
            />
          )}
        </div>

        {/* Data e Hora */}
        <div className="space-y-2 text-xs text-gray-600">
          <div className="flex items-center gap-2">
            <Calendar className="h-3 w-3 text-blue-500 flex-shrink-0" />
            <span className="capitalize">{date}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-3 w-3 text-green-500 flex-shrink-0" />
            <span>{time}</span>
          </div>
        </div>

        {/* Local */}
        <div className="flex items-start gap-2 text-xs text-gray-600">
          <MapPin className="h-3 w-3 text-red-500 flex-shrink-0 mt-0.5" />
          <span className="break-words">{event.local_texto}</span>
        </div>

        {/* Categoria */}
        {event.category && (
          <div className="flex items-center gap-2 text-xs">
            <Tag className="h-3 w-3 text-purple-500 flex-shrink-0" />
            <span 
              className="px-2 py-1 rounded text-white text-xs font-medium"
              style={{ backgroundColor: event.category.cor }}
            >
              {event.category.nome}
            </span>
          </div>
        )}

        {/* Instrutor */}
        {event.instructor_name && (
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <User className="h-3 w-3 text-orange-500 flex-shrink-0" />
            <span>{event.instructor_name}</span>
          </div>
        )}

        {/* Participantes */}
        {event.current_participants !== undefined && (
          <div className="text-xs text-gray-600">
            👥 {event.current_participants}
            {event.max_participants ? `/${event.max_participants}` : ''} participantes
          </div>
        )}

        {/* Descrição */}
        {event.description && (
          <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
            {event.description}
          </p>
        )}

        {/* Botão para ir ao evento */}
        <Button 
          onClick={handleGoToEvent}
          size="sm"
          className="w-full mt-3 text-xs py-2 h-8"
          aria-label="Ir para a página do evento"
        >
          <ArrowRight className="h-3 w-3 mr-2" />
          Ir para o evento
        </Button>
      </div>
    </Card>
  )
}
