"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Filter, X, Calendar, DollarSign, MapPin, Award } from "lucide-react"
import type { SearchFilters } from "@/lib/supabase/queries"

interface SearchFiltersProps {
  onFiltersChange: (filters: SearchFilters) => void
  categories: Array<{ id: string; name: string; color: string }>
  eventTypes: string[]
  priceRange: { min: number; max: number }
  initialFilters?: SearchFilters
}

export default function SearchFiltersComponent({
  onFiltersChange,
  categories,
  eventTypes,
  priceRange,
  initialFilters = {},
}: SearchFiltersProps) {
  const [filters, setFilters] = useState<SearchFilters>(initialFilters)
  const [showAdvanced, setShowAdvanced] = useState(false)

  // Update filters when they change
  useEffect(() => {
    onFiltersChange(filters)
  }, [filters, onFiltersChange])

  const updateFilter = (key: keyof SearchFilters, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value === "" ? undefined : value,
    }))
  }

  const clearFilters = () => {
    setFilters({})
  }

  const getActiveFiltersCount = () => {
    return Object.values(filters).filter((value) => value !== undefined && value !== "" && value !== null).length
  }

  const getEventTypeText = (type: string) => {
    const typeMap: Record<string, string> = {
      workshop: "Workshop",
      seminar: "Seminário",
      course: "Curso",
      conference: "Conferência",
      webinar: "Webinar",
      training: "Treinamento",
    }
    return typeMap[type] || type
  }

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      draft: "Rascunho",
      published: "Publicado",
      cancelled: "Cancelado",
      completed: "Concluído",
    }
    return statusMap[status] || status
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Buscar e Filtrar Eventos
          </CardTitle>
          <div className="flex items-center gap-2">
            {getActiveFiltersCount() > 0 && (
              <Badge variant="secondary">
                {getActiveFiltersCount()} filtro{getActiveFiltersCount() > 1 ? "s" : ""} ativo
                {getActiveFiltersCount() > 1 ? "s" : ""}
              </Badge>
            )}
            <Button variant="outline" size="sm" onClick={() => setShowAdvanced(!showAdvanced)}>
              <Filter className="h-4 w-4 mr-2" />
              {showAdvanced ? "Ocultar" : "Filtros Avançados"}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Basic Search */}
        <div className="space-y-2">
          <Label htmlFor="search">Buscar por título ou descrição</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="search"
              placeholder="Digite para buscar eventos..."
              value={filters.search || ""}
              onChange={(e) => updateFilter("search", e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Quick Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Categoria</Label>
            <Select value={filters.category || "all"} onValueChange={(value) => updateFilter("category", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Todas as categorias" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as categorias</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Tipo de Evento</Label>
            <Select value={filters.event_type || "all"} onValueChange={(value) => updateFilter("event_type", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Todos os tipos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tipos</SelectItem>
                {eventTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {getEventTypeText(type)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={filters.status || "all"} onValueChange={(value) => updateFilter("status", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Todos os status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="draft">Rascunho</SelectItem>
                <SelectItem value="published">Publicado</SelectItem>
                <SelectItem value="cancelled">Cancelado</SelectItem>
                <SelectItem value="completed">Concluído</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Advanced Filters */}
        {showAdvanced && (
          <div className="space-y-6 pt-6 border-t">
            <h3 className="text-lg font-medium flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtros Avançados
            </h3>

            {/* Date Range */}
            <div className="space-y-4">
              <Label className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Período do Evento
              </Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date_from" className="text-sm text-gray-600">
                    Data inicial
                  </Label>
                  <Input
                    id="date_from"
                    type="date"
                    value={filters.date_from || ""}
                    onChange={(e) => updateFilter("date_from", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date_to" className="text-sm text-gray-600">
                    Data final
                  </Label>
                  <Input
                    id="date_to"
                    type="date"
                    value={filters.date_to || ""}
                    onChange={(e) => updateFilter("date_to", e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Price Range */}
            <div className="space-y-4">
              <Label className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Faixa de Preço (R$)
              </Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price_min" className="text-sm text-gray-600">
                    Preço mínimo
                  </Label>
                  <Input
                    id="price_min"
                    type="number"
                    min={priceRange.min}
                    max={priceRange.max}
                    step="0.01"
                    placeholder={`Min: R$ ${priceRange.min}`}
                    value={filters.price_min || ""}
                    onChange={(e) =>
                      updateFilter("price_min", e.target.value ? Number.parseFloat(e.target.value) : undefined)
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price_max" className="text-sm text-gray-600">
                    Preço máximo
                  </Label>
                  <Input
                    id="price_max"
                    type="number"
                    min={priceRange.min}
                    max={priceRange.max}
                    step="0.01"
                    placeholder={`Max: R$ ${priceRange.max}`}
                    value={filters.price_max || ""}
                    onChange={(e) =>
                      updateFilter("price_max", e.target.value ? Number.parseFloat(e.target.value) : undefined)
                    }
                  />
                </div>
              </div>
            </div>

            {/* Boolean Filters */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Apenas eventos online
                </Label>
                <Switch
                  checked={filters.is_online === true}
                  onCheckedChange={(checked) => updateFilter("is_online", checked ? true : undefined)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Award className="h-4 w-4" />
                  Apenas com certificado
                </Label>
                <Switch
                  checked={filters.has_certificate === true}
                  onCheckedChange={(checked) => updateFilter("has_certificate", checked ? true : undefined)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Clear Filters */}
        {getActiveFiltersCount() > 0 && (
          <div className="flex justify-end pt-4 border-t">
            <Button variant="outline" onClick={clearFilters}>
              <X className="h-4 w-4 mr-2" />
              Limpar Filtros
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
