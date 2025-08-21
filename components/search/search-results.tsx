"use client"

import { useState, useEffect } from "react"
import EventCard from "@/components/dashboard/event-card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { GraduationCap, SortAsc, SortDesc } from "lucide-react"
import type { Event } from "@/lib/supabase/queries"

interface SearchResultsProps {
  events: Event[]
  isLoading?: boolean
  onEventEdit?: (event: Event) => void
  onEventDelete?: (event: Event) => void
}

type SortOption = "date_asc" | "date_desc" | "title_asc" | "title_desc" | "price_asc" | "price_desc"

export default function SearchResults({ events, isLoading, onEventEdit, onEventDelete }: SearchResultsProps) {
  const [sortedEvents, setSortedEvents] = useState<Event[]>(events)
  const [sortBy, setSortBy] = useState<SortOption>("date_asc")

  useEffect(() => {
    const sorted = [...events].sort((a, b) => {
      switch (sortBy) {
        case "date_asc":
          return new Date(a.start_date).getTime() - new Date(b.start_date).getTime()
        case "date_desc":
          return new Date(b.start_date).getTime() - new Date(a.start_date).getTime()
        case "title_asc":
          return a.title.localeCompare(b.title)
        case "title_desc":
          return b.title.localeCompare(a.title)
        case "price_asc":
          return a.price - b.price
        case "price_desc":
          return b.price - a.price
        default:
          return 0
      }
    })
    setSortedEvents(sorted)
  }, [events, sortBy])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Buscando eventos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Results Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Resultados da Busca</h2>
          <p className="text-sm text-gray-600">
            {events.length} {events.length === 1 ? "evento encontrado" : "eventos encontrados"}
          </p>
        </div>

        {events.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Ordenar por:</span>
            <Select value={sortBy} onValueChange={(value: SortOption) => setSortBy(value)}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date_asc">
                  <div className="flex items-center gap-2">
                    <SortAsc className="h-4 w-4" />
                    Data (mais antigo)
                  </div>
                </SelectItem>
                <SelectItem value="date_desc">
                  <div className="flex items-center gap-2">
                    <SortDesc className="h-4 w-4" />
                    Data (mais recente)
                  </div>
                </SelectItem>
                <SelectItem value="title_asc">
                  <div className="flex items-center gap-2">
                    <SortAsc className="h-4 w-4" />
                    Título (A-Z)
                  </div>
                </SelectItem>
                <SelectItem value="title_desc">
                  <div className="flex items-center gap-2">
                    <SortDesc className="h-4 w-4" />
                    Título (Z-A)
                  </div>
                </SelectItem>
                <SelectItem value="price_asc">
                  <div className="flex items-center gap-2">
                    <SortAsc className="h-4 w-4" />
                    Preço (menor)
                  </div>
                </SelectItem>
                <SelectItem value="price_desc">
                  <div className="flex items-center gap-2">
                    <SortDesc className="h-4 w-4" />
                    Preço (maior)
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* Results Grid */}
      {sortedEvents.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <GraduationCap className="h-16 w-16 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum evento encontrado</h3>
          <p className="text-gray-600 mb-6">Tente ajustar os filtros de busca ou criar um novo evento</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sortedEvents.map((event) => (
            <EventCard key={event.id} event={event} onEdit={onEventEdit} onDelete={onEventDelete} />
          ))}
        </div>
      )}
    </div>
  )
}
