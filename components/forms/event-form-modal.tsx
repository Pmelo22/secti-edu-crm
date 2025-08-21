"use client"

import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format, parseISO } from 'date-fns'
import { CalendarIcon, Clock, MapPin, Users, FileText, Save, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/badges/event-badges'
import { cn } from '@/lib/utils'
import { Event } from '@/lib/types/events'

// Schema específico para o formulário do calendário
const calendarEventSchema = z.object({
  title: z.string().min(1, "Título é obrigatório").max(200, "Título muito longo"),
  nome_popular: z.string().max(100, "Nome popular muito longo").optional(),
  description: z.string().max(2000, "Descrição muito longa").optional(),
  start_date: z.string().min(1, "Data de início é obrigatória"),
  end_date: z.string().min(1, "Data de fim é obrigatória"),
  status: z.enum(['PENDENTE', 'CONFIRMADO', 'ADIADO', 'CANCELADO', 'CONCLUIDO']),
  turno: z.enum(['MANHA', 'TARDE', 'NOITE']).optional(),
  cidade: z.string().max(100, "Nome da cidade muito longo").optional(),
  publico_alvo: z.string().max(500, "Público alvo muito longo").optional(),
  capacidade_maxima: z.number().int().positive().min(1).max(1000).optional(),
}).refine((data) => new Date(data.start_date) < new Date(data.end_date), {
  message: "Data de início deve ser anterior à data de fim",
  path: ["end_date"]
})

type CalendarEventFormData = z.infer<typeof calendarEventSchema>

interface EventFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  event?: Event | null
  onSubmit: (data: CalendarEventFormData) => Promise<void>
  isLoading?: boolean
}

export function EventFormModal({
  open,
  onOpenChange,
  event,
  onSubmit,
  isLoading = false
}: EventFormModalProps) {
  const [selectedDate, setSelectedDate] = useState<Date>()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<CalendarEventFormData>({
    resolver: zodResolver(calendarEventSchema),
    defaultValues: {
      title: '',
      nome_popular: '',
      description: '',
      start_date: '',
      end_date: '',
      status: 'PENDENTE',
      turno: 'MANHA',
      cidade: '',
      publico_alvo: '',
      capacidade_maxima: 50,
    },
  })

  // Reset form quando o modal abre/fecha ou evento muda
  useEffect(() => {
    if (open && event) {
      // Mapear status legados para os novos
      let mappedStatus = event.status
      if (['draft', 'published', 'cancelled', 'completed'].includes(event.status)) {
        const statusMap: Record<string, 'PENDENTE' | 'CONFIRMADO' | 'ADIADO' | 'CANCELADO' | 'CONCLUIDO'> = {
          'draft': 'PENDENTE',
          'published': 'CONFIRMADO',
          'cancelled': 'CANCELADO',
          'completed': 'CONCLUIDO'
        }
        mappedStatus = statusMap[event.status] || 'PENDENTE'
      }

      // Mapear turno
      let mappedTurno: 'MANHA' | 'TARDE' | 'NOITE' = 'MANHA'
      if (event.turno) {
        const turnoMap: Record<string, 'MANHA' | 'TARDE' | 'NOITE'> = {
          'MATUTINO': 'MANHA',
          'VESPERTINO': 'TARDE',
          'NOTURNO': 'NOITE',
          'MANHA': 'MANHA',
          'TARDE': 'TARDE',
          'NOITE': 'NOITE'
        }
        mappedTurno = turnoMap[event.turno] || 'MANHA'
      }

      form.reset({
        title: event.title,
        nome_popular: event.nome_popular || '',
        description: event.description || '',
        start_date: format(new Date(event.start_date), "yyyy-MM-dd'T'HH:mm"),
        end_date: format(new Date(event.end_date), "yyyy-MM-dd'T'HH:mm"),
        status: mappedStatus as 'PENDENTE' | 'CONFIRMADO' | 'ADIADO' | 'CANCELADO' | 'CONCLUIDO',
        turno: mappedTurno,
        cidade: event.cidade || '',
        publico_alvo: (event as any).publico_alvo || '',
        capacidade_maxima: (event as any).capacidade_maxima || 50,
      })
      setSelectedDate(new Date(event.start_date))
    } else if (open && !event) {
      const now = new Date()
      const defaultStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0)
      const defaultEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 17, 0)
      
      form.reset({
        title: '',
        nome_popular: '',
        description: '',
        start_date: format(defaultStart, "yyyy-MM-dd'T'HH:mm"),
        end_date: format(defaultEnd, "yyyy-MM-dd'T'HH:mm"),
        status: 'PENDENTE',
        turno: 'MANHA',
        cidade: '',
        publico_alvo: '',
        capacidade_maxima: 50,
      })
      setSelectedDate(defaultStart)
    }
  }, [open, event, form])

  const handleSubmit = async (data: CalendarEventFormData) => {
    try {
      setIsSubmitting(true)
      await onSubmit(data)
      onOpenChange(false)
    } catch (error) {
      console.error('Erro ao salvar evento:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return
    
    setSelectedDate(date)
    
    // Atualizar as datas do formulário mantendo os horários
    const currentStart = form.getValues('start_date')
    const currentEnd = form.getValues('end_date')
    
    let startTime = '09:00'
    let endTime = '17:00'
    
    if (currentStart) {
      const startDate = parseISO(currentStart)
      startTime = format(startDate, 'HH:mm')
    }
    
    if (currentEnd) {
      const endDate = parseISO(currentEnd)
      endTime = format(endDate, 'HH:mm')
    }
    
    const newStart = format(date, "yyyy-MM-dd") + 'T' + startTime
    const newEnd = format(date, "yyyy-MM-dd") + 'T' + endTime
    
    form.setValue('start_date', newStart)
    form.setValue('end_date', newEnd)
  }

  const statusOptions = [
    { value: 'PENDENTE', label: 'Pendente', color: 'amber' },
    { value: 'CONFIRMADO', label: 'Confirmado', color: 'emerald' },
    { value: 'ADIADO', label: 'Adiado', color: 'orange' },
    { value: 'CANCELADO', label: 'Cancelado', color: 'red' },
    { value: 'CONCLUIDO', label: 'Concluído', color: 'gray' },
  ] as const

  const turnoOptions = [
    { value: 'MANHA', label: 'Manhã (06:00 - 12:00)' },
    { value: 'TARDE', label: 'Tarde (12:00 - 18:00)' },
    { value: 'NOITE', label: 'Noite (18:00 - 24:00)' },
  ] as const

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <CalendarIcon className="h-5 w-5" />
            <span>{event ? 'Editar Evento' : 'Novo Evento'}</span>
          </DialogTitle>
          <DialogDescription>
            {event 
              ? 'Edite as informações do evento educacional.'
              : 'Crie um novo evento educacional preenchendo as informações abaixo.'
            }
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Coluna da Esquerda */}
              <div className="space-y-4">
                {/* Informações Básicas */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center space-x-2">
                    <FileText className="h-4 w-4" />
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
                            placeholder="Ex: Workshop de React.js" 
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
                            placeholder="Ex: React Workshop 2024" 
                            {...field} 
                          />
                        </FormControl>
                        <FormDescription>
                          Nome simplificado para exibição no calendário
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
                            placeholder="Descreva o evento, objetivos, metodologia..."
                            className="min-h-[100px]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Status e Configurações */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Configurações</h3>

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
                              {statusOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  <div className="flex items-center space-x-2">
                                    <StatusBadge status={option.value} />
                                    <span>{option.label}</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="capacidade_maxima"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Capacidade Máxima</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="1"
                              max="1000"
                              value={field.value || ''}
                              onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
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
                            {turnoOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Coluna da Direita */}
              <div className="space-y-4">
                {/* Data e Horário */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center space-x-2">
                    <Clock className="h-4 w-4" />
                    <span>Data e Horário</span>
                  </h3>

                  {/* Seletor de Data */}
                  <div>
                    <Label>Data do Evento</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal mt-2",
                            !selectedDate && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {selectedDate ? (
                            format(selectedDate, "dd/MM/yyyy")
                          ) : (
                            "Selecione uma data"
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={handleDateSelect}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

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
                </div>

                {/* Localização e Público */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center space-x-2">
                    <MapPin className="h-4 w-4" />
                    <span>Localização e Público</span>
                  </h3>

                  <FormField
                    control={form.control}
                    name="cidade"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cidade</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Ex: São Paulo, Rio de Janeiro..." 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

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
                </div>

                {/* Preview do Evento */}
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
                        {form.watch('cidade') && (
                          <span>📍 {form.watch('cidade')}</span>
                        )}
                        <span>⏰ {form.watch('turno')}</span>
                        <span>👥 {form.watch('capacidade_maxima')} vagas</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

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
                disabled={isSubmitting || isLoading}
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
