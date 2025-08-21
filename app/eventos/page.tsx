"use client"

import { useState, useEffect } from "react"
import { PageHeader } from "@/components/navigation/main-navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/badges/event-badges"
import { Plus, Search, Filter, Calendar, MapPin, Users, Clock } from "lucide-react"
import { Event } from "@/lib/types/events"
import { getEvents } from "@/lib/supabase/queries-extended"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import Link from "next/link"
import { motion } from "framer-motion"

export default function EventosPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [cityFilter, setCityFilter] = useState("all")

  // Carregar eventos
  useEffect(() => {
    async function loadEvents() {
      try {
        setIsLoading(true)
        const data = await getEvents()
        setEvents(data)
        setFilteredEvents(data)
      } catch (error) {
        console.error('Erro ao carregar eventos:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadEvents()
  }, [])

  // Filtrar eventos
  useEffect(() => {
    let filtered = events

    // Filtro por busca
    if (searchTerm) {
      filtered = filtered.filter(event =>
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.nome_popular?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filtro por status
    if (statusFilter !== "all") {
      filtered = filtered.filter(event => event.status === statusFilter)
    }

    // Filtro por cidade
    if (cityFilter !== "all") {
      filtered = filtered.filter(event => event.cidade === cityFilter)
    }

    setFilteredEvents(filtered)
  }, [events, searchTerm, statusFilter, cityFilter])

  // Extrair cidades únicas para o filtro
  const uniqueCities = Array.from(new Set(events.map(event => event.cidade).filter(Boolean)))

  // Função para formatar data
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "dd 'de' MMMM, yyyy 'às' HH:mm", { locale: ptBR })
    } catch {
      return "Data inválida"
    }
  }

  const getTurnoLabel = (turno: string) => {
    const turnos: Record<string, string> = {
      'MANHA': 'Manhã',
      'TARDE': 'Tarde',
      'NOITE': 'Noite',
      'MATUTINO': 'Manhã',
      'VESPERTINO': 'Tarde',
      'NOTURNO': 'Noite'
    }
    return turnos[turno] || turno
  }

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-96">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            <span className="text-muted-foreground">Carregando eventos...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <PageHeader
        title="Lista de Eventos"
        description="Visualize e gerencie todos os eventos educacionais"
        breadcrumb={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Eventos" }
        ]}
        actions={
          <Button asChild>
            <Link href="/calendario">
              <Plus className="h-4 w-4 mr-2" />
              Novo Evento
            </Link>
          </Button>
        }
      />

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>Filtros</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Busca */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar eventos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filtro por Status */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Todos os status" />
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

            {/* Filtro por Cidade */}
            <Select value={cityFilter} onValueChange={setCityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Todas as cidades" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as cidades</SelectItem>
                {uniqueCities.map(city => city && (
                  <SelectItem key={city} value={city}>{city}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Mostrar total */}
            <div className="flex items-center space-x-2">
              <Badge variant="secondary">
                {filteredEvents.length} evento{filteredEvents.length !== 1 ? 's' : ''} encontrado{filteredEvents.length !== 1 ? 's' : ''}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Eventos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredEvents.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold text-muted-foreground mb-2">
              Nenhum evento encontrado
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || statusFilter !== "all" || cityFilter !== "all"
                ? "Tente ajustar os filtros para ver mais eventos."
                : "Crie seu primeiro evento para começar."
              }
            </p>
            <Button asChild>
              <Link href="/calendario">
                <Plus className="h-4 w-4 mr-2" />
                Criar Evento
              </Link>
            </Button>
          </div>
        ) : (
          filteredEvents.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="h-full hover:shadow-lg transition-shadow duration-200">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1 flex-1">
                      <CardTitle className="text-lg line-clamp-2">
                        {event.title}
                      </CardTitle>
                      {event.nome_popular && (
                        <CardDescription className="font-medium">
                          {event.nome_popular}
                        </CardDescription>
                      )}
                    </div>
                    <StatusBadge status={event.status} />
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Descrição */}
                  {event.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {event.description}
                    </p>
                  )}

                  {/* Informações principais */}
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{formatDate(event.start_date)}</span>
                    </div>

                    {event.cidade && (
                      <div className="flex items-center space-x-2 text-sm">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>{event.cidade}</span>
                      </div>
                    )}

                    {event.turno && (
                      <div className="flex items-center space-x-2 text-sm">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{getTurnoLabel(event.turno)}</span>
                      </div>
                    )}

                    {event.max_participants && (
                      <div className="flex items-center space-x-2 text-sm">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {event.current_participants || 0}/{event.max_participants} participantes
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Ações */}
                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="flex items-center space-x-2">
                      {event.is_online && (
                        <Badge variant="outline">Online</Badge>
                      )}
                      {event.certificate_available && (
                        <Badge variant="outline">Certificado</Badge>
                      )}
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        asChild
                      >
                        <Link href={`/evento/${event.id}`}>
                          Ver detalhes
                        </Link>
                      </Button>
                      <Button
                        size="sm"
                        asChild
                      >
                        <Link href={`/calendario?edit=${event.id}`}>
                          Editar
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}
