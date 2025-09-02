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

export default function EventosPage() {
  // Estados dos filtros
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [selectedTurno, setSelectedTurno] = useState<string>('all')
  const [selectedCity, setSelectedCity] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('nearest') // Padrão: mais próximos
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Debounce para a busca
  const debouncedSearchTerm = useDebounce(searchTerm, 300)

  // Hook de eventos
  const { events, loading, cities, fetchEvents, createEvent } = useEvents()

  // Carregar eventos iniciais apenas uma vez
  useEffect(() => {
    fetchEvents({}, true)
  }, [])

  // Aplicar filtros quando mudarem
  useEffect(() => {
    const filters: SearchFilters = {}
    
    if (debouncedSearchTerm) filters.search = debouncedSearchTerm
    if (selectedCategory !== 'all') filters.category = selectedCategory
    if (selectedStatus !== 'all') filters.status = selectedStatus
    if (selectedTurno !== 'all') filters.turno = selectedTurno as 'MANHÃ' | 'TARDE' | 'NOITE'
    if (selectedCity !== 'all') filters.cidade = selectedCity

    fetchEvents(filters, false)
  }, [debouncedSearchTerm, selectedCategory, selectedStatus, selectedTurno, selectedCity, fetchEvents])

  // Função para ordenar eventos baseado na seleção atual
  const getSortedEvents = () => {
    if (!events.length) return []
    
    const now = new Date()
    
    return [...events].sort((a, b) => {
      const dateA = new Date(a.start_date)
      const dateB = new Date(b.start_date)
      
      switch (sortBy) {
        case 'nearest': // Mais próximos da data atual primeiro, mas futuros antes de passados
          const isAfutureEvent = dateA >= now
          const isBfutureEvent = dateB >= now
          
          // Se um é futuro e outro é passado, futuro vem primeiro
          if (isAfutureEvent && !isBfutureEvent) return -1
          if (!isAfutureEvent && isBfutureEvent) return 1
          
          // Se ambos são futuros ou ambos são passados, ordenar por proximidade
          const diffA = Math.abs(dateA.getTime() - now.getTime())
          const diffB = Math.abs(dateB.getTime() - now.getTime())
          return diffA - diffB
          
        case 'oldest': // Mais antigos primeiro (data crescente)
          return dateA.getTime() - dateB.getTime()
          
        case 'title_asc': // Ordem alfabética A-Z
          return a.title.localeCompare(b.title)
          
        case 'title_desc': // Ordem alfabética Z-A
          return b.title.localeCompare(a.title)
          
        default:
          // Padrão: mais próximos com prioridade para futuros
          const isAdefaultFuture = dateA >= now
          const isBdefaultFuture = dateB >= now
          
          if (isAdefaultFuture && !isBdefaultFuture) return -1
          if (!isAdefaultFuture && isBdefaultFuture) return 1
          
          const defaultDiffA = Math.abs(dateA.getTime() - now.getTime())
          const defaultDiffB = Math.abs(dateB.getTime() - now.getTime())
          return defaultDiffA - defaultDiffB
      }
    })
  }

  const sortedEvents = getSortedEvents()

  const handleCreateEventSuccess = () => {
    setIsModalOpen(false)
    fetchEvents({}, false)
  }

  const handleClearFilters = () => {
    setSearchTerm('')
    setSelectedCategory('all')
    setSelectedStatus('all')
    setSelectedTurno('all')
    setSelectedCity('all')
    setSortBy('nearest')
  }

  // Verificar se há filtros ativos
  const hasActiveFilters = Boolean(
    searchTerm || 
    selectedCategory !== 'all' || 
    selectedStatus !== 'all' || 
    selectedTurno !== 'all' || 
    selectedCity !== 'all' || 
    sortBy !== 'nearest'
  )

  return (
    <div className="container mx-auto p-4 space-y-6">
      {/* Cabeçalho */}
      <EventHeader 
        onCreateEvent={() => setIsModalOpen(true)}
        onImportComplete={() => fetchEvents({}, false)}
      />

      {/* Filtros */}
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
          {sortedEvents.length === 0 ? 'Nenhum evento encontrado' : 
           sortedEvents.length === 1 ? '1 evento encontrado' : 
           `${sortedEvents.length} eventos encontrados`}
        </p>
      </div>

      {/* Lista de Eventos */}
      <EventList 
        events={sortedEvents}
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
