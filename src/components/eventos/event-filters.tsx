"use client"

import { useState, useEffect } from 'react'
import { Search, Filter } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'

interface Category {
  id: string
  nome: string
}

interface EventFiltersProps {
  searchTerm: string
  onSearchChange: (value: string) => void
  selectedCategory: string
  onCategoryChange: (value: string) => void
  selectedStatus: string
  onStatusChange: (value: string) => void
  selectedTurno: string
  onTurnoChange: (value: string) => void
  selectedCity: string
  onCityChange: (value: string) => void
  sortBy: string
  onSortChange: (value: string) => void
  cities: string[]
  onClearFilters: () => void
  hasActiveFilters: boolean
}

export function EventFilters({
  searchTerm,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedStatus,
  onStatusChange,
  selectedTurno,
  onTurnoChange,
  selectedCity,
  onCityChange,
  sortBy,
  onSortChange,
  cities,
  onClearFilters,
  hasActiveFilters
}: EventFiltersProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [loadingCategories, setLoadingCategories] = useState(true)

  // Carregar categorias do banco de dados
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoadingCategories(true)
        const response = await fetch('/api/categories')
        if (response.ok) {
          const data = await response.json()
          setCategories(data || [])
        } else {
          console.error('Erro ao buscar categorias')
          // Fallback para categorias padrão
          setCategories([
            { id: '1', nome: 'Robótica' },
            { id: '2', nome: 'Inteligência Artificial' },
            { id: '3', nome: 'Games' },
            { id: '4', nome: 'Informática' },
            { id: '5', nome: 'Design' },
            { id: '6', nome: 'Programação' },
            { id: '7', nome: 'Impressão 3D' },
            { id: '8', nome: 'Eletrônica' }
          ])
        }
      } catch (error) {
        console.error('Erro ao buscar categorias:', error)
        // Fallback para categorias padrão
        setCategories([
          { id: '1', nome: 'Robótica' },
          { id: '2', nome: 'Inteligência Artificial' },
          { id: '3', nome: 'Games' },
          { id: '4', nome: 'Informática' },
          { id: '5', nome: 'Design' },
          { id: '6', nome: 'Programação' },
          { id: '7', nome: 'Impressão 3D' },
          { id: '8', nome: 'Eletrônica' }
        ])
      } finally {
        setLoadingCategories(false)
      }
    }

    fetchCategories()
  }, [])
  return (
    <div className="flex flex-col space-y-4">
      <div className="flex-1">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Buscar por título, descrição ou nome popular..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 text-sm sm:text-base"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        <Select value={selectedCategory} onValueChange={onCategoryChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder={loadingCategories ? "Carregando..." : "Categoria"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as categorias</SelectItem>
            {loadingCategories ? (
              <div className="p-2 text-sm text-muted-foreground">
                Carregando categorias...
              </div>
            ) : categories.length > 0 ? (
              categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.nome}
                </SelectItem>
              ))
            ) : (
              <div className="p-2 text-sm text-muted-foreground">
                Nenhuma categoria encontrada
              </div>
            )}
          </SelectContent>
        </Select>

        <Select value={selectedStatus} onValueChange={onStatusChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            <SelectItem value="CONFIRMADO">Confirmado</SelectItem>
            <SelectItem value="PENDENTE">Pendente</SelectItem>
            <SelectItem value="ADIADO">Adiado</SelectItem>
            <SelectItem value="CANCELADO">Cancelado</SelectItem>
            <SelectItem value="CONCLUIDO">Concluído</SelectItem>
          </SelectContent>
        </Select>

        <Select value={selectedTurno} onValueChange={onTurnoChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Turno" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os turnos</SelectItem>
            <SelectItem value="MANHÃ">Manhã</SelectItem>
            <SelectItem value="TARDE">Tarde</SelectItem>
            <SelectItem value="NOITE">Noite</SelectItem>
          </SelectContent>
        </Select>

        <Select value={selectedCity} onValueChange={onCityChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Cidade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as cidades</SelectItem>
            {cities.map(city => (
              <SelectItem key={city} value={city}>
                {city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sortBy} onValueChange={onSortChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Ordenação" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date_desc">📅 Mais recentes</SelectItem>
            <SelectItem value="date_asc">📅 Mais próximos</SelectItem>
            <SelectItem value="title_asc">🔤 A-Z</SelectItem>
            <SelectItem value="title_desc">🔤 Z-A</SelectItem>
            <SelectItem value="none">Sem ordenação</SelectItem>
          </SelectContent>
        </Select>

        <Button variant="outline" size="icon" className="hidden lg:flex">
          <Filter className="h-4 w-4" />
        </Button>
      </div>

      {/* Contador de resultados e limpar filtros */}
      {hasActiveFilters && (
        <div className="flex items-center justify-end">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onClearFilters}
            className="text-xs"
          >
            Limpar filtros
          </Button>
        </div>
      )}
    </div>
  )
}
