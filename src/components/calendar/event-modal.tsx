"use client"

import { useState } from 'react'
import { Event } from '@/lib/types/events'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Tag, 
  ExternalLink,
  FileText,
  Smartphone,
  Globe
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface EventModalProps {
  event: Event | null
  isOpen: boolean
  onClose: () => void
}

export function EventModal({ event, isOpen, onClose }: EventModalProps) {
  const router = useRouter()

  if (!event) return null

  const handleViewDetails = () => {
    router.push(`/eventos/${event.id}`)
    onClose()
  }

  const getStatusColor = (status: string) => {
    const colors = {
      'PENDENTE': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'CONFIRMADO': 'bg-green-100 text-green-800 border-green-200',
      'ADIADO': 'bg-orange-100 text-orange-800 border-orange-200',
      'CANCELADO': 'bg-red-100 text-red-800 border-red-200',
      'CONCLUIDO': 'bg-gray-100 text-gray-800 border-gray-200'
    }
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200'
  }

  const getTurnoIcon = (turno: string) => {
    const icons = {
      'MANHÃ': '🌅',
      'TARDE': '☀️',
      'NOITE': '🌙'
    }
    return icons[turno as keyof typeof icons] || '⏰'
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold pr-8">
            {event.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status e Categoria */}
          <div className="flex items-center gap-3 flex-wrap">
            <Badge className={getStatusColor(event.status)}>
              {event.status}
            </Badge>
            {event.category && (
              <Badge variant="outline" className="flex items-center gap-1">
                <Tag className="h-3 w-3" />
                {event.category.nome}
              </Badge>
            )}
            {event.event_type && (
              <Badge variant="secondary">
                {event.event_type}
              </Badge>
            )}
          </div>

          {/* Informações principais */}
          <div className="grid gap-4">
            {/* Data e Hora */}
            <Card>
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div className="space-y-1">
                    <div className="font-medium">Data do Evento</div>
                    <div className="text-sm text-gray-600">
                      {format(new Date(event.start_date), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                      {event.start_date !== event.end_date && (
                        <span> até {format(new Date(event.end_date), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</span>
                      )}
                    </div>
                    {(event.hora_inicio || event.hora_fim) && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="h-4 w-4" />
                        {event.hora_inicio && <span>{event.hora_inicio}</span>}
                        {event.hora_inicio && event.hora_fim && <span>-</span>}
                        {event.hora_fim && <span>{event.hora_fim}</span>}
                        {event.turno && (
                          <span className="ml-2">
                            {getTurnoIcon(event.turno)} {event.turno}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Local */}
            {(event.local_texto || event.cidade) && (
              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-red-600 mt-0.5" />
                    <div className="space-y-1">
                      <div className="font-medium">Local</div>
                      <div className="text-sm text-gray-600">
                        {event.local_texto && <div>{event.local_texto}</div>}
                        {event.cidade && <div>{event.cidade}</div>}
                        {event.is_online && (
                          <div className="flex items-center gap-1 text-blue-600">
                            <Globe className="h-4 w-4" />
                            Evento Online
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Participantes */}
            {(event.current_participants !== undefined || event.max_participants) && (
              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-start gap-3">
                    <Users className="h-5 w-5 text-green-600 mt-0.5" />
                    <div className="space-y-1">
                      <div className="font-medium">Participantes</div>
                      <div className="text-sm text-gray-600">
                        {event.current_participants || 0} participante(s)
                        {event.max_participants && (
                          <span> de {event.max_participants} vagas</span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Descrição */}
            {event.description && (
              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-start gap-3">
                    <FileText className="h-5 w-5 text-purple-600 mt-0.5" />
                    <div className="space-y-1">
                      <div className="font-medium">Descrição</div>
                      <div className="text-sm text-gray-600 whitespace-pre-wrap">
                        {event.description}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Instrutor */}
            {(event.instructor_name || event.instructor_email) && (
              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-start gap-3">
                    <Smartphone className="h-5 w-5 text-indigo-600 mt-0.5" />
                    <div className="space-y-1">
                      <div className="font-medium">Instrutor</div>
                      <div className="text-sm text-gray-600">
                        {event.instructor_name && <div>{event.instructor_name}</div>}
                        {event.instructor_email && (
                          <div className="text-blue-600">{event.instructor_email}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Notas */}
            {event.notas && (
              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-start gap-3">
                    <FileText className="h-5 w-5 text-gray-600 mt-0.5" />
                    <div className="space-y-1">
                      <div className="font-medium">Observações</div>
                      <div className="text-sm text-gray-600 whitespace-pre-wrap">
                        {event.notas}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Ações */}
          <div className="flex gap-3 pt-4 border-t">
            <Button onClick={handleViewDetails} className="flex-1">
              <ExternalLink className="h-4 w-4 mr-2" />
              Ver Detalhes Completos
            </Button>
            <Button variant="outline" onClick={onClose}>
              Fechar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
