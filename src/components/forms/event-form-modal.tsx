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
import { CATEGORY_NAMES } from '@/lib/categories'
import type { Event } from '@/lib/types/events'

// Schema simples para o modal
const simpleEventSchema = z.object({
  title: z.string().min(1, "Título é obrigatório"),
  nome_popular: z.string().optional(),
  description: z.string().optional(),
  categoria: z.string().optional(),
  status: z.enum(['PENDENTE', 'CONFIRMADO', 'ADIADO', 'CANCELADO', 'CONCLUIDO']),
  turno: z.enum(['MANHA', 'TARDE', 'NOITE']).optional(),
  capacidade_maxima: z.number().min(0).optional(),
  participantes_presentes: z.number().min(0).optional(),
  endereco_completo: z.string().optional(),
  publico_alvo: z.string().optional(),
  instructor_name: z.string().optional(),
  instructor_email: z.string().optional(),
  objetivos: z.string().optional(),
  metodologia: z.string().optional(),
  certificate_available: z.boolean().default(true),
  start_date: z.string(),
  end_date: z.string()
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
      categoria: 'Oficina de Robótica (Básica e/ou Avançada)',
      turno: 'MANHA',
      capacidade_maxima: 25,
      publico_alvo: 'Professores da rede pública e estudantes de licenciatura'
    }
  },
  {
    id: 'course',
    name: 'Curso',
    icon: GraduationCap,
    data: {
      categoria: 'Oficina de Informática Básica',
      turno: 'MANHA',
      capacidade_maxima: 30,
      publico_alvo: 'Professores e coordenadores pedagógicos'
    }
  },
  {
    id: 'seminar',
    name: 'Seminário',
    icon: UserCheck,
    data: {
      categoria: 'Oficina de IA Generativa',
      turno: 'TARDE',
      capacidade_maxima: 100,
      publico_alvo: 'Comunidade educacional em geral'
    }
  },
  {
    id: 'training',
    name: 'Treinamento',
    icon: Sparkles,
    data: {
      categoria: 'Oficina de Games',
      turno: 'MANHA',
      capacidade_maxima: 20,
      publico_alvo: 'Professores e técnicos em educação'
    }
  }
]

const COMMON_CATEGORIES = CATEGORY_NAMES

export function EventFormModal({ open, onOpenChange, event, onSuccess }: EventFormModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState<LocationPoint | null>(null)

  const form = useForm<SimpleEventFormData>({
    resolver: zodResolver(simpleEventSchema),
    defaultValues: {
      title: '',
      nome_popular: '',
      description: '',
      categoria: '',
      status: 'PENDENTE',
      turno: 'MANHA',
      capacidade_maxima: 30,
      participantes_presentes: 0,
      endereco_completo: '',
      publico_alvo: '',
      instructor_name: '',
      instructor_email: '',
      objetivos: '',
      metodologia: '',
      certificate_available: true,
      start_date: '',
      end_date: ''
    }
  })

  // Preencher formulário quando um evento for passado
  useEffect(() => {
    if (event) {
      form.reset({
        title: event.title || '',
        nome_popular: event.nome_popular || '',
        description: event.description || '',
        categoria: (event as any).categoria || '',
        status: (event.status as any) || 'PENDENTE',
        turno: (event.turno as any) || 'MANHA',
        capacidade_maxima: (event as any).capacidade_maxima || 30,
        participantes_presentes: (event as any).participantes_presentes || 0,
        endereco_completo: (event as any).endereco_completo || '',
        publico_alvo: (event as any).publico_alvo || '',
        instructor_name: event.instructor_name || '',
        instructor_email: event.instructor_email || '',
        objetivos: (event as any).objetivos || '',
        metodologia: (event as any).metodologia || '',
        certificate_available: event.certificate_available || true,
        start_date: event.start_date || '',
        end_date: event.end_date || ''
      })

      if (event.start_date) {
        // Data será preenchida automaticamente pelo form.reset
      }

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
      form.setValue(key as keyof SimpleEventFormData, value as any)
    })
  }

  const handleSubmit = async (data: SimpleEventFormData) => {
    setIsSubmitting(true)
    
    try {
      // Adicionar coordenadas se selecionadas
      const finalData = {
        ...data,
        latitude: selectedLocation?.lat || null,
        longitude: selectedLocation?.lng || null
      }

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
        throw new Error('Erro ao salvar evento')
      }

      onSuccess?.()
      onOpenChange(false)
      form.reset()
      setSelectedLocation(null)
    } catch (error) {
      console.error('Erro ao salvar evento:', error)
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
                  name="categoria"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Categoria</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione uma categoria" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {COMMON_CATEGORIES.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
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
                    name="capacidade_maxima"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Participantes previstos</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="Ex: 30"
                            {...field} 
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="participantes_presentes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Participantes presentes</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="Ex: 25"
                            {...field} 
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
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o turno" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="MANHA">Manhã</SelectItem>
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
                        <FormLabel>Início</FormLabel>
                        <FormControl>
                          <Input 
                            type="datetime-local" 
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
                        <FormLabel>Fim</FormLabel>
                        <FormControl>
                          <Input 
                            type="datetime-local" 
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
                  name="publico_alvo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Público Alvo</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Ex: Professores da rede pública, Estudantes de pedagogia..."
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
                    <span>👥 {form.watch('capacidade_maxima')} previstos / {form.watch('participantes_presentes')} presentes</span>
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
