"use client"

import { Event } from "@/lib/types/events"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CalendarIcon, MapPinIcon, UsersIcon, ClockIcon } from "lucide-react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

interface EventCardProps {
  event: Event
  onEventClick?: (event: Event) => void
}

export function EventCard({ event, onEventClick }: EventCardProps) {
  const startDate = new Date(event.start_date)
  const endDate = new Date(event.end_date)
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case "CONFIRMADO":
        return "bg-green-100 text-green-800 hover:bg-green-200"
      case "PENDENTE":
        return "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
      case "ADIADO":
        return "bg-orange-100 text-orange-800 hover:bg-orange-200"
      case "CANCELADO":
        return "bg-red-100 text-red-800 hover:bg-red-200"
      case "CONCLUIDO":
        return "bg-gray-100 text-gray-800 hover:bg-gray-200"
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-200"
    }
  }

  const getTurnoDisplay = (turno: string | null | undefined) => {
    switch (turno) {
      case "MANHÃ":
        return "Manhã"
      case "TARDE":
        return "Tarde"
      case "NOITE":
        return "Noite"
      default:
        return "Não definido"
    }
  }

  return (
    <Card 
      className="h-full flex flex-col hover:shadow-lg transition-shadow cursor-pointer"
      onClick={() => onEventClick?.(event)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg line-clamp-2">{event.title}</CardTitle>
          <Badge className={getStatusColor(event.status)}>
            {event.status}
          </Badge>
        </div>
        {event.nome_popular && (
          <p className="text-sm text-muted-foreground">({event.nome_popular})</p>
        )}
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        <p className="text-sm text-muted-foreground line-clamp-3">
          {event.description || "Sem descrição disponível"}
        </p>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
            <span>{format(startDate, "PPP", { locale: ptBR })}</span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <ClockIcon className="h-4 w-4 text-muted-foreground" />
            <span>
              {format(startDate, "HH:mm")} - {format(endDate, "HH:mm")} ({getTurnoDisplay(event.turno)})
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <MapPinIcon className="h-4 w-4 text-muted-foreground" />
            <span className="line-clamp-1">
              {event.is_online ? "Online" : `${event.local_texto || event.location}, ${event.cidade}`}
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <UsersIcon className="h-4 w-4 text-muted-foreground" />
            <span>
              {event.current_participants} / {event.max_participants || "∞"} participantes
            </span>
          </div>
        </div>

        {event.category && (
          <div className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: event.category.cor }}
            />
            <span className="text-sm">{event.category.nome}</span>
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-3">
        <div className="flex items-center justify-between w-full">
          <span className="text-sm font-medium">
            {event.price > 0 ? `R$ ${event.price.toFixed(2)}` : "Gratuito"}
          </span>
          {event.certificate_available && (
            <Badge variant="outline" className="text-xs">
              Certificado
            </Badge>
          )}
        </div>
      </CardFooter>
    </Card>
  )
}
