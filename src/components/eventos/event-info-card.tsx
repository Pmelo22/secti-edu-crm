"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Calendar, 
  Clock, 
  Users, 
  Tag,
  Info,
  Target,
  BookOpen
} from "lucide-react"
import { Event } from "@/lib/types/events"
import { formatDate, formatTime } from "@/lib/utils"

interface EventInfoCardProps {
  event: Event
}

export function EventInfoCard({ event }: EventInfoCardProps) {
  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'ativo':
      case 'confirmado':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'pendente':
      case 'aguardando':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'cancelado':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'finalizado':
      case 'concluído':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'workshop':
        return 'Oficina'
      case 'palestra':
        return 'Palestra'
      case 'curso':
        return 'Curso'
      case 'seminário':
      case 'seminario':
        return 'Seminário'
      case 'conferência':
      case 'conferencia':
        return 'Conferência'
      case 'reunião':
      case 'reuniao':
        return 'Reunião'
      default:
        return type || 'Evento'
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Info className="h-5 w-5" />
          <span>Informações do Evento</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Tipo do Evento (removido status pois já existe no header) */}
        {event.type && (
          <div className="flex flex-wrap gap-2 pb-2 border-b border-border/40">
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              <BookOpen className="h-3 w-3 mr-1" />
              {getTypeLabel(event.type)}
            </Badge>
          </div>
        )}

        {/* Data e Hora */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Data de Início</span>
              </div>
              <p className="text-sm text-muted-foreground ml-6">
                {formatDate(event.data_inicio || event.start_date)}
              </p>
            </div>

            {(event.data_fim || event.end_date) && (
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Data de Término</span>
                </div>
                <p className="text-sm text-muted-foreground ml-6">
                  {formatDate(event.data_fim || event.end_date)}
                </p>
              </div>
            )}
          </div>

          {/* Horários */}
          {(event.hora_inicio || event.hora_fim) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {event.hora_inicio && (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Horário de Início</span>
                  </div>
                  <p className="text-sm text-muted-foreground ml-6">
                    {formatTime(event.hora_inicio)}
                  </p>
                </div>
              )}
              
              {event.hora_fim && (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Horário de Término</span>
                  </div>
                  <p className="text-sm text-muted-foreground ml-6">
                    {formatTime(event.hora_fim)}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Capacidade e Categoria */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border/40">
          {(event.capacidade || event.max_participants) && (
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-sm">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Capacidade</span>
              </div>
              <p className="text-sm text-muted-foreground ml-6">
                {event.capacidade || event.max_participants} participantes
              </p>
            </div>
          )}

          {(event.categoria || event.category) && (
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-sm">
                <Tag className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Categoria</span>
              </div>
              <p className="text-sm font-medium text-purple-700 ml-6">
                {event.categoria || event.category?.nome}
              </p>
            </div>
          )}
        </div>

        {/* Público-alvo */}
        {event.publico_alvo && (
          <div className="space-y-2 pt-2 border-t border-border/40">
            <div className="flex items-center space-x-2 text-sm">
              <Target className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Público-alvo</span>
            </div>
            <p className="text-sm text-muted-foreground ml-6">
              {event.publico_alvo}
            </p>
          </div>
        )}

        {/* Descrição */}
        {(event.descricao || event.description) && (
          <div className="space-y-2 pt-2 border-t border-border/40">
            <div className="flex items-center space-x-2 text-sm">
              <Info className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Descrição</span>
            </div>
            <div className="ml-6 p-3 bg-muted/30 rounded-lg">
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {event.descricao || event.description}
              </p>
            </div>
          </div>
        )}

        {/* Objetivos */}
        {event.objetivos && (
          <div className="space-y-2 pt-2 border-t border-border/40">
            <div className="flex items-center space-x-2 text-sm">
              <Target className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Objetivos</span>
            </div>
            <div className="ml-6 p-3 bg-muted/30 rounded-lg">
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {event.objetivos}
              </p>
            </div>
          </div>
        )}

        {/* Observações */}
        {(event.observacoes || event.notas) && (
          <div className="space-y-2 pt-2 border-t border-border/40">
            <div className="flex items-center space-x-2 text-sm">
              <Info className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Observações</span>
            </div>
            <div className="ml-6 p-3 bg-muted/30 rounded-lg">
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {event.observacoes || event.notas}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
