"use client"

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useParams, useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Mail, 
  User, 
  DollarSign, 
  Award, 
  Globe, 
  FileText, 
  ArrowLeft, 
  Edit, 
  Trash2,
  AlertCircle,
  Check,
  X,
  ExternalLink,
  Download
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/badges/event-badges'
import { EventFormModal } from '@/components/forms/event-form-modal'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useToast } from '@/hooks/use-toast'

import { Event } from '@/lib/types/events'

export default function EventoDetalhesPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    if (params.id) {
      fetchEvent(params.id as string)
    }
  }, [params.id])

  const fetchEvent = async (eventId: string) => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/events/${eventId}`)
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Evento não encontrado')
        }
        throw new Error('Erro ao carregar evento')
      }

      const result = await response.json()
      
      if (result.success) {
        setEvent(result.data)
      } else {
        throw new Error(result.error || 'Erro ao carregar evento')
      }
    } catch (error) {
      console.error('Erro ao carregar evento:', error)
      setError(error instanceof Error ? error.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateEvent = async (data: any) => {
    if (!event) return

    try {
      setIsUpdating(true)
      
      // Mapear campos do formulário para o schema da API
      const eventData = {
        title: data.title,
        nome_popular: data.nome_popular || null,
        description: data.description || null,
        event_type: event.event_type || 'CAPACITACAO',
        start_date: data.start_date,
        end_date: data.end_date,
        turno: data.turno || 'MANHA',
        cidade: data.cidade || 'São Luís',
        local_texto: event.local_texto || 'Local a definir',
        location: data.cidade || event.local_texto,
        is_online: event.is_online || false,
        online_link: event.online_link || null,
        max_participants: data.capacidade_maxima || event.max_participants || 50,
        price: event.price || 0,
        status: data.status || 'PENDENTE',
        instructor_name: event.instructor_name || null,
        instructor_email: event.instructor_email || null,
        certificate_available: event.certificate_available || false,
        notas: data.publico_alvo || event.notas || null
      }

      console.log('Updating event with data:', eventData)

      const response = await fetch(`/api/events/${event.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Erro ao atualizar evento')
      }

      const result = await response.json()
      
      if (result.success) {
        toast({
          title: "Evento atualizado com sucesso!",
          description: `O evento "${data.title}" foi atualizado.`
        })
        
        // Recarregar evento
        fetchEvent(event.id)
        setIsEditModalOpen(false)
      } else {
        throw new Error(result.error || 'Erro ao atualizar evento')
      }
    } catch (error) {
      console.error('Erro ao atualizar evento:', error)
      toast({
        variant: "destructive",
        title: "Erro ao atualizar evento",
        description: error instanceof Error ? error.message : "Erro desconhecido"
      })
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDeleteEvent = async () => {
    if (!event || !confirm('Tem certeza que deseja excluir este evento? Esta ação não pode ser desfeita.')) {
      return
    }

    try {
      setIsDeleting(true)

      const response = await fetch(`/api/events/${event.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Erro ao excluir evento')
      }

      const result = await response.json()
      
      if (result.success) {
        toast({
          title: "Evento excluído com sucesso!",
          description: `O evento "${event.title}" foi excluído.`
        })
        
        // Voltar para a lista de eventos
        router.push('/eventos')
      } else {
        throw new Error(result.error || 'Erro ao excluir evento')
      }
    } catch (error) {
      console.error('Erro ao excluir evento:', error)
      toast({
        variant: "destructive",
        title: "Erro ao excluir evento",
        description: error instanceof Error ? error.message : "Erro desconhecido"
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const formatTurno = (turno: string) => {
    switch (turno) {
      case 'MATUTINO':
      case 'MANHA':
        return 'Manhã (06:00 - 12:00)'
      case 'VESPERTINO':
      case 'TARDE':
        return 'Tarde (12:00 - 18:00)'
      case 'NOTURNO':
      case 'NOITE':
        return 'Noite (18:00 - 24:00)'
      default:
        return turno
    }
  }

  const formatEventType = (type: string) => {
    switch (type) {
      case 'CAPACITACAO':
        return 'Capacitação'
      case 'WORKSHOP':
        return 'Workshop'
      case 'PALESTRA':
        return 'Palestra'
      case 'CURSO':
        return 'Curso'
      case 'SEMINARIO':
        return 'Seminário'
      default:
        return type
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        </div>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
          <AlertCircle className="h-16 w-16 text-muted-foreground" />
          <h2 className="text-2xl font-bold">Evento não encontrado</h2>
          <p className="text-muted-foreground text-center max-w-md">
            {error || 'O evento que você está procurando não foi encontrado ou pode ter sido removido.'}
          </p>
          <Button onClick={() => router.push('/eventos')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar aos Eventos
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header com Navegação */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="flex items-center space-x-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar</span>
        </Button>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={() => setIsEditModalOpen(true)}
            disabled={isUpdating || isDeleting}
          >
            <Edit className="h-4 w-4 mr-2" />
            Editar
          </Button>
          <Button
            variant="destructive"
            onClick={handleDeleteEvent}
            disabled={isUpdating || isDeleting}
          >
            {isDeleting ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            ) : (
              <Trash2 className="h-4 w-4 mr-2" />
            )}
            Excluir
          </Button>
        </div>
      </div>

      {/* Título e Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-start md:justify-between space-y-4 md:space-y-0">
          <div className="flex-1">
            <h1 className="text-4xl font-bold tracking-tight">{event.title}</h1>
            {event.nome_popular && (
              <p className="text-xl text-muted-foreground mt-2">{event.nome_popular}</p>
            )}
          </div>
          <StatusBadge status={event.status} className="text-lg px-4 py-2" />
        </div>

        {event.description && (
          <p className="text-lg text-muted-foreground leading-relaxed">
            {event.description}
          </p>
        )}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Coluna Principal */}
        <div className="lg:col-span-2 space-y-6">
          {/* Informações Básicas */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>Informações do Evento</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-blue-500" />
                    <div>
                      <p className="font-medium">Data de Início</p>
                      <p className="text-muted-foreground">
                        {format(new Date(event.start_date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-red-500" />
                    <div>
                      <p className="font-medium">Data de Término</p>
                      <p className="text-muted-foreground">
                        {format(new Date(event.end_date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                      </p>
                    </div>
                  </div>

                  {event.turno && (
                    <div className="flex items-center space-x-3">
                      <Clock className="h-5 w-5 text-orange-500" />
                      <div>
                        <p className="font-medium">Turno</p>
                        <p className="text-muted-foreground">{formatTurno(event.turno)}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center space-x-3">
                    <FileText className="h-5 w-5 text-purple-500" />
                    <div>
                      <p className="font-medium">Tipo de Evento</p>
                      <p className="text-muted-foreground">{formatEventType(event.event_type)}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Localização */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapPin className="h-5 w-5" />
                  <span>Localização</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {event.cidade && (
                    <div className="flex items-center space-x-3">
                      <MapPin className="h-5 w-5 text-green-500" />
                      <div>
                        <p className="font-medium">Cidade</p>
                        <p className="text-muted-foreground">{event.cidade}</p>
                      </div>
                    </div>
                  )}

                  {event.local_texto && (
                    <div className="flex items-center space-x-3">
                      <MapPin className="h-5 w-5 text-blue-500" />
                      <div>
                        <p className="font-medium">Local</p>
                        <p className="text-muted-foreground">{event.local_texto}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center space-x-3">
                    <Globe className="h-5 w-5 text-purple-500" />
                    <div>
                      <p className="font-medium">Modalidade</p>
                      <p className="text-muted-foreground">
                        {event.is_online ? 'Online' : 'Presencial'}
                      </p>
                    </div>
                  </div>

                  {event.is_online && event.online_link && (
                    <div className="flex items-center space-x-3">
                      <ExternalLink className="h-5 w-5 text-indigo-500" />
                      <div>
                        <p className="font-medium">Link Online</p>
                        <a 
                          href={event.online_link} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          Acessar evento
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                {event.local_texto && (
                  <div className="mt-4 p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">{event.local_texto}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Equipe Responsável */}
          {event.event_equipe && event.event_equipe.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="h-5 w-5" />
                    <span>Equipe Responsável</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {event.event_equipe.map((member) => (
                      <div key={member.equipe_id} className="flex items-center space-x-3">
                        <Avatar>
                          <AvatarImage src={member.equipe?.avatar_url ?? undefined} />
                          <AvatarFallback>
                            {member.equipe?.nome?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{member.equipe?.nome}</p>
                          <p className="text-sm text-muted-foreground">{member.papel}</p>
                          {member.equipe?.funcao && (
                            <p className="text-xs text-muted-foreground">{member.equipe.funcao}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Notas Adicionais */}
          {event.notas && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <FileText className="h-5 w-5" />
                    <span>Informações Adicionais</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">{event.notas}</p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Detalhes Rápidos */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Detalhes Rápidos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {event.max_participants && (
                  <div className="flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <Users className="h-4 w-4" />
                      <span>Vagas</span>
                    </span>
                    <Badge variant="secondary">{event.max_participants}</Badge>
                  </div>
                )}

                {event.price !== null && event.price !== undefined && (
                  <div className="flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <DollarSign className="h-4 w-4" />
                      <span>Preço</span>
                    </span>
                    <Badge variant={event.price === 0 ? "secondary" : "default"}>
                      {event.price === 0 ? 'Gratuito' : `R$ ${event.price.toFixed(2)}`}
                    </Badge>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="flex items-center space-x-2">
                    <Award className="h-4 w-4" />
                    <span>Certificado</span>
                  </span>
                  <Badge variant={event.certificate_available ? "default" : "secondary"}>
                    {event.certificate_available ? (
                      <Check className="h-3 w-3 mr-1" />
                    ) : (
                      <X className="h-3 w-3 mr-1" />
                    )}
                    {event.certificate_available ? 'Disponível' : 'Não disponível'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Categoria */}
          {event.category && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Categoria</CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge 
                    variant="secondary" 
                    style={{ 
                      backgroundColor: event.category.cor + '20', 
                      color: event.category.cor 
                    }}
                    className="text-sm px-3 py-1"
                  >
                    {event.category.nome}
                  </Badge>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Instrutor */}
          {(event.instructor_name || event.instructor_email) && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Instrutor</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {event.instructor_name && (
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4" />
                      <span>{event.instructor_name}</span>
                    </div>
                  )}
                  {event.instructor_email && (
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4" />
                      <a 
                        href={`mailto:${event.instructor_email}`}
                        className="text-blue-600 hover:underline"
                      >
                        {event.instructor_email}
                      </a>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Ações */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Ações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar Detalhes
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Calendar className="h-4 w-4 mr-2" />
                  Adicionar ao Calendário
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Modal de Edição */}
      <EventFormModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        event={event}
        onSubmit={handleUpdateEvent}
        isLoading={isUpdating}
      />
    </div>
  )
}
