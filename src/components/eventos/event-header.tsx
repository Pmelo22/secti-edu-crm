"use client"

import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import CSVImportModal from '@/components/eventos/forms/csv-import-modal'

interface EventHeaderProps {
  onCreateEvent: () => void
  onImportComplete: () => void
}

export function EventHeader({ onCreateEvent, onImportComplete }: EventHeaderProps) {
  return (
    <div className="flex flex-col space-y-4 sm:space-y-0 sm:flex-row sm:items-center justify-between">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Eventos Educacionais</h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          Gerencie e acompanhe eventos, cursos e capacitações
        </p>
      </div>
      <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
        <CSVImportModal onImportComplete={onImportComplete} />
        <Button onClick={onCreateEvent} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Novo Evento
        </Button>
      </div>
    </div>
  )
}
