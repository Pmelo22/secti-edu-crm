"use client"

import React, { useState, useEffect } from 'react'
import { EventFormModal } from '@/components/eventos/forms/event-form-modal'
import { 
  EventHeader, 
  EventFilters, 
  EventList, 
  useEvents, 
  useDebounce,
  SearchFilters 
} from '@/components/eventos'
// import { EventsDebugger } from '@/components/eventos/events-debugger'

export default function EventosPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [selectedTurno, setSelectedTurno] = useState<string>('all')
  const [selectedCity, setSelectedCity] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('date_desc') // Mais recente primeiro por padrão
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Debounce para a busca (300ms de delay - mais rápido e suave)
  const debouncedSearchTerm = useDebounce(searchTerm, 300)

  // Custom hook para gerenciar eventos (removido categories da destruturação)
  const { events, loading, cities, fetchEvents, createEvent, sortEvents } = useEvents()

  // Carregar eventos na inicialização
  useEffect(() => {
    fetchEvents({}, true)
  }, [])

  // Aplicar filtros quando mudarem (usando debounced search term)
  useEffect(() => {
    const filters: SearchFilters = {}
    
    if (debouncedSearchTerm) filters.search = debouncedSearchTerm
    if (selectedCategory !== 'all') filters.category = selectedCategory
    if (selectedStatus !== 'all') filters.status = selectedStatus
    if (selectedTurno !== 'all') filters.turno = selectedTurno as 'MANHÃ' | 'TARDE' | 'NOITE'
    if (selectedCity !== 'all') filters.cidade = selectedCity

    fetchEvents(filters, false)
  }, [debouncedSearchTerm, selectedCategory, selectedStatus, selectedTurno, selectedCity])

  // Re-ordenar quando a ordenação muda
  useEffect(() => {
    if (events.length > 0) {
      sortEvents(sortBy)
    }
  }, [sortBy])

  const handleCreateEventSuccess = () => {
    setIsModalOpen(false)
    // Recarregar eventos
    fetchEvents({}, false)
  }

  const handleClearFilters = () => {
    setSearchTerm('')
    setSelectedCategory('all')
    setSelectedStatus('all')
    setSelectedTurno('all')
    setSelectedCity('all')
    setSortBy('date_desc')
  }

  // Verificar se há filtros ativos
  const hasActiveFilters = Boolean(
    searchTerm || 
    selectedCategory !== 'all' || 
    selectedStatus !== 'all' || 
    selectedTurno !== 'all' || 
    selectedCity !== 'all' || 
    sortBy !== 'date_desc'
  )

  return (
    <div className="container mx-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <EventHeader 
        onCreateEvent={() => setIsModalOpen(true)}
        onImportComplete={() => fetchEvents({}, false)}
      />

      {/* Filtros e Busca */}
      <EventFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        selectedTurno={selectedTurno}
        onTurnoChange={setSelectedTurno}
        selectedCity={selectedCity}
        onCityChange={setSelectedCity}
        sortBy={sortBy}
        onSortChange={setSortBy}
        cities={cities}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Contador de resultados */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {events.length === 0 ? 'Nenhum evento encontrado' : 
           events.length === 1 ? '1 evento encontrado' : 
           `${events.length} eventos encontrados`}
        </p>
      </div>

      {/* Lista de Eventos */}
      <EventList 
        events={events}
        loading={loading}
        onCreateEvent={() => setIsModalOpen(true)}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Modal de Criação de Evento */}
      <EventFormModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSuccess={handleCreateEventSuccess}
      />
    </div>
  )
}
