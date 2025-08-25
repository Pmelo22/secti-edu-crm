"use client"

import { motion, AnimatePresence } from 'framer-motion'
import { Calendar, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EventCard } from './event-card'
import { Event } from '@/lib/types/events'

interface EventListProps {
  events: Event[]
  loading: boolean
  onCreateEvent: () => void
  hasActiveFilters: boolean
}

export function EventList({ events, loading, onCreateEvent, hasActiveFilters }: EventListProps) {
  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        </div>
      </div>
    )
  }

  if (events.length === 0) {
    return (
      <div className="text-center py-8 sm:py-12">
        <Calendar className="h-8 w-8 sm:h-12 sm:w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-base sm:text-lg font-semibold mb-2">Nenhum evento encontrado</h3>
        <p className="text-muted-foreground mb-4 text-sm sm:text-base">
          {hasActiveFilters
            ? 'Tente ajustar os filtros de busca'
            : 'Comece criando seu primeiro evento educacional'
          }
        </p>
        <Button onClick={onCreateEvent} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Criar Primeiro Evento
        </Button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
      <AnimatePresence>
        {events.map((event) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            <EventCard event={event} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
