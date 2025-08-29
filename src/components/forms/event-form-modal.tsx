'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  Users, 
  BookOpen, 
  Settings, 
  Save, 
  X,
  Sparkles,
  GraduationCap,
  UserCheck,
  Wrench
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription,
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { StatusBadge } from '@/components/badges/event-badges'
import { LocationPicker, type LocationPoint } from '@/components/ui/location-picker'
import { NotificationService } from '@/lib/notifications/notification-service'
import type { Event } from '@/lib/types/events'

// Schema simples para o modal
const simpleEventSchema = z.object({
  title: z.string().min(1, "Título é obrigatório"),
  nome_popular: z.string().optional(),
  description: z.string().optional(),
  event_type: z.string().default('CAPACITACAO'),
  category_id: z.string().optional(),
  status: z.enum(['PENDENTE', 'CONFIRMADO', 'ADIADO', 'CANCELADO', 'CONCLUIDO']),
  turno: z.enum(['MANHÃ', 'TARDE', 'NOITE']).optional(),
  max_participants: z.number().min(0).optional(),
  current_participants: z.number().min(0).optional(),
  cidade: z.string().default('São Luís'),
  local_texto: z.string().optional(),
  instructor_name: z.string().optional(),
  instructor_email: z.string().optional(),
  certificate_available: z.boolean().default(true),
  start_date: z.string(),
  end_date: z.string(),
  hora_inicio: z.string().optional(),
  hora_fim: z.string().optional(),
  price: z.number().min(0).default(0),
  is_online: z.boolean().default(false),
  latitude: z.number().optional(),
  longitude: z.number().optional()
}).refine((data) => {
  if (data.start_date && data.end_date) {
    return new Date(data.start_date) < new Date(data.end_date)
  }
  return true
}, {
  message: "Data de início deve ser anterior à data de fim",
  path: ["end_date"]
}).refine((data) => {
  if (data.hora_inicio && data.hora_fim) {
    const [startHour, startMin] = data.hora_inicio.split(':').map(Number)
    const [endHour, endMin] = data.hora_fim.split(':').map(Number)
    const startMinutes = startHour * 60 + startMin
    const endMinutes = endHour * 60 + endMin
    return startMinutes < endMinutes
  }
  return true
}, {
  message: "Horário de início deve ser anterior ao horário de fim",
  path: ["hora_fim"]
})

type SimpleEventFormData = z.infer<typeof simpleEventSchema>

interface EventFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  event?: Event | null
  onSuccess?: () => void
}

// Templates de eventos comuns
const EVENT_TEMPLATES = [
  {
    id: 'workshop',
    name: 'Workshop',
    icon: Wrench,
    data: {
      category_id: 'Robótica',
      turno: 'MANHÃ',
      max_participants: 25
    }
  },
  {
    id: 'course',
    name: 'Curso',
    icon: GraduationCap,
    data: {
      category_id: 'Informática',
      turno: 'MANHÃ',
      max_participants: 30
    }
  },
  {
    id: 'seminar',
    name: 'Seminário',
    icon: UserCheck,
    data: {
      category_id: 'Inteligência Artificial',
      turno: 'TARDE',
      max_participants: 100
    }
  },
  {
    id: 'training',
    name: 'Treinamento',
    icon: Sparkles,
    data: {
      category_id: 'Games',
      turno: 'MANHÃ',
      max_participants: 20
    }
  }
]

interface Category {
  id: string;
  nome: string;
}

export function EventFormModal({ open, onOpenChange, event, onSuccess }: EventFormModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState<LocationPoint | null>(null)
  const [categories, setCategories] = useState<any[]>([])
  const [loadingCategories, setLoadingCategories] = useState(true)

  const form = useForm<SimpleEventFormData>({
    resolver: zodResolver(simpleEventSchema),
    defaultValues: {
      title: '',
      nome_popular: '',
      description: '',
      event_type: 'CAPACITACAO',
      category_id: '',
      status: 'PENDENTE',
      turno: 'MANHÃ',
      max_participants: 30,
      current_participants: 0,
      cidade: 'São Luís',
      local_texto: '',
      instructor_name: '',
      instructor_email: '',
      certificate_available: true,
      start_date: '',
      end_date: '',
      hora_inicio: '',
      hora_fim: '',
      price: 0,
      is_online: false,
      latitude: undefined,
      longitude: undefined
    }
  })

  // Buscar categorias do banco de dados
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
          // Fallback para categorias padrão em caso de erro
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
        // Fallback para categorias padrão em caso de erro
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

    if (open) {
      fetchCategories()
    }
  }, [open])

  // Preencher formulário quando um evento for passado
  useEffect(() => {
    if (event) {
      form.reset({
        title: event.title || '',
        nome_popular: event.nome_popular || '',
        description: event.description || '',
        event_type: (event as any).event_type || 'CAPACITACAO',
        category_id: (event as any).category_id || '',
        status: (event.status as any) || 'PENDENTE',
        turno: (event.turno as any) || 'MANHÃ',
        max_participants: (event as any).max_participants || 30,
        current_participants: (event as any).current_participants || 0,
        cidade: (event as any).cidade || 'São Luís',
        local_texto: (event as any).local_texto || '',
        instructor_name: event.instructor_name || '',
        instructor_email: event.instructor_email || '',
        certificate_available: event.certificate_available || true,
        start_date: event.start_date || '',
        end_date: event.end_date || '',
        hora_inicio: (event as any).hora_inicio || '',
        hora_fim: (event as any).hora_fim || '',
        price: (event as any).price || 0,
        is_online: (event as any).is_online || false
      })

      if (event.latitude && event.longitude) {
        setSelectedLocation({
          lat: event.latitude,
          lng: event.longitude
        })
      }
    } else {
      form.reset()
      setSelectedLocation(null)
    }
  }, [event, form])

  const handleLocationChange = (location: LocationPoint | null) => {
    setSelectedLocation(location)
  }

  const applyTemplate = (template: typeof EVENT_TEMPLATES[0]) => {
    Object.entries(template.data).forEach(([key, value]) => {
      if (key === 'category_id' && typeof value === 'string') {
        // Buscar o ID da categoria pelo nome
        const category = categories.find(cat => cat.nome === value)
        if (category) {
          form.setValue(key as keyof SimpleEventFormData, category.id as any)
        } else {
          form.setValue(key as keyof SimpleEventFormData, value as any)
        }
      } else {
        form.setValue(key as keyof SimpleEventFormData, value as any)
      }
    })
  }

  const handleSubmit = async (data: SimpleEventFormData) => {
    setIsSubmitting(true)
    
    try {
      // Preparar dados finais incluindo coordenadas
      const finalData = {
        ...data,
        latitude: selectedLocation?.lat || null,
        longitude: selectedLocation?.lng || null
      }

      console.log('Enviando dados:', finalData)

      const url = event ? `/api/events/${event.id}` : '/api/events'
      const method = event ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(finalData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        console.error('Erro na resposta:', errorData)
        throw new Error(errorData.error || 'Erro ao salvar evento')
      }

      if (event) {
        NotificationService.events.updated(data.title)
      } else {
        NotificationService.events.created(data.title)
      }

      onSuccess?.()
      onOpenChange(false)
      form.reset()
      setSelectedLocation(null)
    } catch (error) {
      console.error('Erro ao salvar evento:', error)
      const operation = event ? 'atualizar' : 'criar'
      NotificationService.events.error(operation, error instanceof Error ? error.message : undefined)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="w-[95vw] max-w-[1400px] max-h-[95vh] overflow-y-auto"
        style={{ width: '95vw', maxWidth: '1400px' }}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <CalendarIcon className="h-5 w-5" />
            <span>{event ? 'Editar' : 'Criar'} Evento</span>
          </DialogTitle>
          <DialogDescription>
            {event ? 'Edite as informações do evento abaixo.' : 'Preencha as informações para criar um novo evento.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Coluna da Esquerda */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center space-x-2">
                  <CalendarIcon className="h-4 w-4" />
                  <span>Informações Básicas</span>
                </h3>

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Título do Evento *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Ex: Workshop de Robótica Educacional" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nome_popular"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome Popular</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Ex: Robótica para Iniciantes" 
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        Nome simplificado para divulgação
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descrição</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Descreva o evento..." 
                          className="min-h-[80px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Categoria</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={loadingCategories ? "Carregando categorias..." : "Selecione uma categoria"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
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
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="PENDENTE">Pendente</SelectItem>
                            <SelectItem value="CONFIRMADO">Confirmado</SelectItem>
                            <SelectItem value="ADIADO">Adiado</SelectItem>
                            <SelectItem value="CANCELADO">Cancelado</SelectItem>
                            <SelectItem value="CONCLUIDO">Concluído</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="max_participants"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Participantes previstos</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="Ex: 30"
                            value={field.value || ''} 
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="current_participants"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Participantes presentes</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="Ex: 25"
                            value={field.value || ''} 
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="turno"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Turno</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o turno" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="MANHÃ">Manhã</SelectItem>
                          <SelectItem value="TARDE">Tarde</SelectItem>
                          <SelectItem value="NOITE">Noite</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Coluna da Direita */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center space-x-2">
                  <MapPin className="h-4 w-4" />
                  <span>Local e Data</span>
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="start_date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data de Início</FormLabel>
                        <FormControl>
                          <Input 
                            type="date" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="end_date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data de Fim</FormLabel>
                        <FormControl>
                          <Input 
                            type="date" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="hora_inicio"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Horário de Início</FormLabel>
                        <FormControl>
                          <Input 
                            type="time" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="hora_fim"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Horário de Fim</FormLabel>
                        <FormControl>
                          <Input 
                            type="time" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="instructor_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome do Instrutor</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Ex: João Silva" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* LocationPicker */}
                <div>
                  <h4 className="text-sm font-medium mb-2">Localização no Mapa</h4>
                  <LocationPicker
                    value={selectedLocation}
                    onChange={handleLocationChange}
                  />
                </div>
              </div>
            </div>

            {/* Preview do evento se há título */}
            {form.watch('title') && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 border rounded-lg bg-muted/30"
              >
                <h4 className="font-medium mb-2">Preview do Evento</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{form.watch('title')}</span>
                    <StatusBadge status={form.watch('status')} />
                  </div>
                  {form.watch('nome_popular') && (
                    <div className="text-muted-foreground">
                      {form.watch('nome_popular')}
                    </div>
                  )}
                  <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                    <span>⏰ {form.watch('turno')}</span>
                    <span>👥 {form.watch('max_participants')} previstos / {form.watch('current_participants')} presentes</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Botões de Ação */}
            <div className="flex items-center justify-end space-x-2 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                <X className="h-4 w-4 mr-2" />
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="min-w-[120px]"
              >
                {isSubmitting ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Salvando...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Save className="h-4 w-4" />
                    <span>{event ? 'Atualizar' : 'Criar'} Evento</span>
                  </div>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
