"use client"

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useParams, useRouter } from 'next/navigation'
import { 
  ArrowLeft, 
  AlertCircle
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/badges/event-badges'
import { EventFormModal } from '@/components/forms/event-form-modal'
import { NotificationService } from '@/lib/notifications/notification-service'
import { EventInfoCard } from '@/components/eventos/event-info-card'
import { EventLocationCard } from '@/components/eventos/event-location-card'
import { EventTeamCard } from '@/components/eventos/event-team-card'
import { EventActionsCard } from '@/components/eventos/event-actions-card'

import { Event } from '@/lib/types/events'

export default function EventoDetalhesPage() {
  const params = useParams()
  const router = useRouter()
  
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)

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

  const handleEventUpdated = () => {
    if (event) {
      fetchEvent(event.id)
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
      </div>

      {/* Título e Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-start md:justify-between space-y-4 md:space-y-0">
          <div className="flex-1">
            <h1 className="text-4xl font-bold tracking-tight">{event.titulo || event.title}</h1>
            {(event.subtitulo || event.nome_popular) && (
              <p className="text-xl text-muted-foreground mt-2">{event.subtitulo || event.nome_popular}</p>
            )}
          </div>
          <StatusBadge status={event.status} className="text-lg px-4 py-2" />
        </div>

        {(event.descricao || event.description) && (
          <p className="text-lg text-muted-foreground leading-relaxed">
            {event.descricao || event.description}
          </p>
        )}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Coluna Principal */}
        <div className="space-y-6">
          {/* Informações do Evento */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <EventInfoCard event={event} />
          </motion.div>

          {/* Localização */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <EventLocationCard event={event} />
          </motion.div>

          {/* Equipe do Evento */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <EventTeamCard 
              eventId={event.id} 
              canEdit={true}
            />
          </motion.div>
        </div>

        {/* Coluna Lateral */}
        <div className="space-y-6">
          {/* Ações */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <EventActionsCard 
              event={event}
              canEdit={true}
              canDelete={true}
              onEventUpdated={handleEventUpdated}
            />
          </motion.div>
        </div>
      </div>

      {/* Modal de Edição */}
      <EventFormModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        event={event}
        onSuccess={() => {
          setIsEditModalOpen(false)
          handleEventUpdated()
        }}
      />
    </div>
  )
}
