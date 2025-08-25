"use client"

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Calendar, Clock, MapPin, Users, Search, Filter, Plus, Eye, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/badges/event-badges'
import { EventFormModal } from '@/components/forms/event-form-modal'
import CSVImportModal from '@/components/forms/csv-import-modal'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'

import { Event } from '@/lib/types/events'

interface SearchFilters {
  search?: string
  category?: string
  event_type?: string
  status?: string
  turno?: 'MANHA' | 'TARDE' | 'NOITE'
  cidade?: string
  responsavel?: string
  date_from?: string
  date_to?: string
  price_min?: number
  price_max?: number
  is_online?: boolean
  has_certificate?: boolean
}

export default function EventosPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [selectedTurno, setSelectedTurno] = useState<string>('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)

  // Estados para dados de filtros
  const [categories, setCategories] = useState<Array<{id: string, nome: string, cor: string}>>([])
  const [cities, setCities] = useState<string[]>([])

  const { toast } = useToast()

  const fetchEvents = async (filters: SearchFilters = {}) => {
    try {
      setLoading(true)
      
      // Construir query string
      const queryParams = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString())
        }
      })

      const response = await fetch(`/api/events?${queryParams.toString()}`)
      
      if (!response.ok) {
        throw new Error('Erro ao carregar eventos')
      }

      const result = await response.json()
      
      if (result.success) {
        setEvents(result.data)

        // Extrair categorias únicas
        const uniqueCategories = Array.from(
          new Map(
            result.data
              .map((event: Event) => [event.category?.id, event.category])
              .filter(([id, category]: [string, any]) => id && category)
          ).values()
        ) as Array<{id: string, nome: string, cor: string}>
        setCategories(uniqueCategories)

        // Extrair cidades únicas
        const uniqueCities = Array.from(
          new Set(result.data.map((event: Event) => event.cidade).filter(Boolean))
        ) as string[]
        setCities(uniqueCities)
      } else {
        throw new Error(result.error || 'Erro ao carregar eventos')
      }
    } catch (error) {
      console.error('Erro ao carregar eventos:', error)
      toast({
        variant: "destructive",
        title: "Erro ao carregar eventos",
        description: error instanceof Error ? error.message : "Erro desconhecido"
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  // Aplicar filtros quando mudarem
  useEffect(() => {
    const filters: SearchFilters = {}
    
    if (searchTerm) filters.search = searchTerm
    if (selectedCategory !== 'all') filters.category = selectedCategory
    if (selectedStatus !== 'all') filters.status = selectedStatus
    if (selectedTurno !== 'all') filters.turno = selectedTurno as 'MANHA' | 'TARDE' | 'NOITE'

    fetchEvents(filters)
  }, [searchTerm, selectedCategory, selectedStatus, selectedTurno])

  const handleCreateEvent = async (data: any) => {
    try {
      setIsCreating(true)
      
      // Mapear campos do formulário para o schema da API
      const eventData = {
        title: data.title,
        nome_popular: data.nome_popular || null,
        description: data.description || null,
        event_type: 'CAPACITACAO',
        start_date: data.start_date,
        end_date: data.end_date,
        turno: data.turno || 'MANHA',
        cidade: data.cidade || 'São Luís',
        local_texto: data.cidade || 'Local a definir',
        is_online: false,
        online_link: null,
        max_participants: data.capacidade_maxima || 50,
        current_participants: 0,
        price: 0,
        status: data.status || 'PENDENTE',
        instructor_name: null,
        instructor_email: null,
        certificate_available: false,
        notas: data.publico_alvo || null
      }

      console.log('Sending event data:', eventData)

      const response = await fetch('/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Erro ao criar evento')
      }

      const result = await response.json()
      
      if (result.success) {
        toast({
          title: "Evento criado com sucesso!",
          description: `O evento "${data.title}" foi criado.`
        })
        
        // Recarregar eventos
        fetchEvents()
        setIsModalOpen(false)
      } else {
        throw new Error(result.error || 'Erro ao criar evento')
      }
    } catch (error) {
      console.error('Erro ao criar evento:', error)
      toast({
        variant: "destructive",
        title: "Erro ao criar evento",
        description: error instanceof Error ? error.message : "Erro desconhecido"
      })
    } finally {
      setIsCreating(false)
    }
  }

  const getEventStatusColor = (status: string) => {
    switch (status) {
      case 'published':
      case 'CONFIRMADO':
        return 'bg-green-500'
      case 'draft':
      case 'PENDENTE':
        return 'bg-yellow-500'
      case 'cancelled':
      case 'CANCELADO':
        return 'bg-red-500'
      case 'completed':
      case 'CONCLUIDO':
        return 'bg-gray-500'
      case 'ADIADO':
        return 'bg-orange-500'
      default:
        return 'bg-gray-500'
    }
  }

  const formatTurno = (turno: string) => {
    switch (turno) {
      case 'MATUTINO':
      case 'MANHA':
        return 'Manhã'
      case 'VESPERTINO':
      case 'TARDE':
        return 'Tarde'
      case 'NOTURNO':
      case 'NOITE':
        return 'Noite'
      default:
        return turno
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

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Eventos Educacionais</h1>
          <p className="text-muted-foreground">
            Gerencie e acompanhe eventos, cursos e capacitações
          </p>
        </div>
        <div className="flex gap-2">
          <CSVImportModal onImportComplete={() => fetchEvents()} />
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Evento
          </Button>
        </div>
      </div>

      {/* Filtros e Busca */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar por título, descrição ou nome popular..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Categoria" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as categorias</SelectItem>
              {categories.map(category => (
                <SelectItem key={category.id} value={category.id}>
                  {category.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os status</SelectItem>
              <SelectItem value="PENDENTE">Pendente</SelectItem>
              <SelectItem value="CONFIRMADO">Confirmado</SelectItem>
              <SelectItem value="ADIADO">Adiado</SelectItem>
              <SelectItem value="CANCELADO">Cancelado</SelectItem>
              <SelectItem value="CONCLUIDO">Concluído</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedTurno} onValueChange={setSelectedTurno}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Turno" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os turnos</SelectItem>
              <SelectItem value="MANHA">Manhã</SelectItem>
              <SelectItem value="TARDE">Tarde</SelectItem>
              <SelectItem value="NOITE">Noite</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-blue-500" />
              <div>
                <p className="text-sm font-medium">Total de Eventos</p>
                <p className="text-2xl font-bold">{events.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-green-500" />
              <div>
                <p className="text-sm font-medium">Confirmados</p>
                <p className="text-2xl font-bold">
                  {events.filter(e => e.status === 'CONFIRMADO').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 text-orange-500" />
              <div>
                <p className="text-sm font-medium">Pendentes</p>
                <p className="text-2xl font-bold">
                  {events.filter(e => e.status === 'PENDENTE').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-purple-500" />
              <div>
                <p className="text-sm font-medium">Cidades</p>
                <p className="text-2xl font-bold">{cities.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de Eventos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {events.map((event) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="h-full hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg leading-tight">
                        {event.title}
                      </CardTitle>
                      {event.nome_popular && (
                        <CardDescription className="mt-1">
                          {event.nome_popular}
                        </CardDescription>
                      )}
                    </div>
                    <StatusBadge status={event.status} />
                  </div>
                </CardHeader>

                <CardContent className="space-y-3">
                  {event.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {event.description}
                    </p>
                  )}
                  
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4 mr-2" />
                      <span>
                        {format(new Date(event.start_date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                      </span>
                    </div>
                    
                    {event.turno && (
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Clock className="h-4 w-4 mr-2" />
                        <span>{formatTurno(event.turno)}</span>
                      </div>
                    )}
                    
                    {event.cidade && (
                      <div className="flex items-center text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4 mr-2" />
                        <span>{event.cidade}</span>
                      </div>
                    )}
                    
                    {event.max_participants && (
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Users className="h-4 w-4 mr-2" />
                        <span>{event.max_participants} vagas</span>
                      </div>
                    )}
                  </div>

                  {event.category && (
                    <div className="flex flex-wrap gap-1">
                      <Badge 
                        variant="secondary" 
                        style={{ 
                          backgroundColor: event.category.cor + '20', 
                          color: event.category.cor 
                        }}
                      >
                        {event.category.nome}
                      </Badge>
                    </div>
                  )}
                </CardContent>

                <CardFooter className="pt-0">
                  <Link href={`/eventos/${event.id}`} className="w-full">
                    <Button variant="outline" className="w-full">
                      <Eye className="h-4 w-4 mr-2" />
                      Ver Detalhes
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Estado vazio */}
      {events.length === 0 && !loading && (
        <div className="text-center py-12">
          <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Nenhum evento encontrado</h3>
          <p className="text-muted-foreground mb-4">
            {searchTerm || selectedCategory !== 'all' || selectedStatus !== 'all' || selectedTurno !== 'all'
              ? 'Tente ajustar os filtros de busca'
              : 'Comece criando seu primeiro evento educacional'
            }
          </p>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Criar Primeiro Evento
          </Button>
        </div>
      )}

      {/* Modal de Criação de Evento */}
      <EventFormModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSuccess={() => window.location.reload()}
      />
    </div>
  )
}
