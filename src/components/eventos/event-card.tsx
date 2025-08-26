"use client"

import { Calendar, Clock, MapPin, Users, Eye } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/badges/event-badges'
import { Event } from '@/lib/types/events'

interface EventCardProps {
  event: Event
}

export function EventCard({ event }: EventCardProps) {
  const formatTurno = (turno: string) => {
    switch (turno) {
      case 'MATUTINO':
      case 'MANHÃ':
        return 'Manhã'
      case 'VESPERTINO':
      case 'TARDE':
        return 'Tarde'
      case 'NOTURNO':
      case 'NOITE':
        return 'Noite'
      default:
        return turno
    }
  }

  return (
    <Card className="h-full hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base sm:text-lg leading-tight line-clamp-2">
              {event.title}
            </CardTitle>
            {event.nome_popular && (
              <CardDescription className="mt-1 line-clamp-1">
                {event.nome_popular}
              </CardDescription>
            )}
          </div>
          <div className="flex-shrink-0 ml-2">
            <StatusBadge status={event.status} />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-0">
        {event.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {event.description}
          </p>
        )}
        
        <div className="space-y-2">
          <div className="flex items-center text-sm text-muted-foreground">
            <Calendar className="h-3 w-3 sm:h-4 sm:w-4 mr-2 flex-shrink-0" />
            <span className="truncate">
              {format(new Date(event.start_date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
            </span>
          </div>
          
          {event.turno && (
            <div className="flex items-center text-sm text-muted-foreground">
              <Clock className="h-3 w-3 sm:h-4 sm:w-4 mr-2 flex-shrink-0" />
              <span>{formatTurno(event.turno)}</span>
            </div>
          )}
          
          {event.cidade && (
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="h-3 w-3 sm:h-4 sm:w-4 mr-2 flex-shrink-0" />
              <span className="truncate">{event.cidade}</span>
            </div>
          )}
          
          {event.max_participants && (
            <div className="flex items-center text-sm text-muted-foreground">
              <Users className="h-3 w-3 sm:h-4 sm:w-4 mr-2 flex-shrink-0" />
              <span>{event.max_participants} vagas</span>
            </div>
          )}
        </div>

        {event.category && (
          <div className="flex flex-wrap gap-1">
            <Badge 
              variant="secondary" 
              className="text-xs"
              style={{ 
                backgroundColor: event.category.cor + '20', 
                color: event.category.cor 
              }}
            >
              <span className="truncate">{event.category.nome}</span>
            </Badge>
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-0">
        <Link href={`/eventos/${event.id}`} className="w-full">
          <Button variant="outline" className="w-full text-sm">
            <Eye className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
            Ver Detalhes
          </Button>
        </Link>
      </CardFooter>
    </Card>
  )
}
