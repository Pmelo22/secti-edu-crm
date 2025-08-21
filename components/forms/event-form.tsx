"use client"

import { useActionState, useEffect } from "react"
import { useFormStatus } from "react-dom"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Save, X } from "lucide-react"
import { createEvent, updateEvent } from "@/lib/supabase/actions"
import type { Event } from "@/lib/supabase/queries"

interface EventFormProps {
  event?: Event
  categories: Array<{ id: string; name: string; color: string }>
}

function SubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus()

  return (
    <Button type="submit" disabled={pending} className="bg-blue-600 hover:bg-blue-700">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          {isEditing ? "Atualizando..." : "Criando..."}
        </>
      ) : (
        <>
          <Save className="mr-2 h-4 w-4" />
          {isEditing ? "Atualizar Evento" : "Criar Evento"}
        </>
      )}
    </Button>
  )
}

export default function EventForm({ event, categories }: EventFormProps) {
  const router = useRouter()
  const isEditing = !!event
  const [state, formAction] = useActionState(isEditing ? updateEvent.bind(null, event.id) : createEvent, null)

  useEffect(() => {
    if (state?.success) {
      router.push("/dashboard")
    }
  }, [state, router])

  // Format datetime for input fields
  const formatDateTimeLocal = (dateString: string) => {
    const date = new Date(dateString)
    return date.toISOString().slice(0, 16)
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>{isEditing ? "Editar Evento" : "Criar Novo Evento"}</CardTitle>
        <CardDescription>
          {isEditing ? "Atualize as informações do evento" : "Preencha os dados para criar um novo evento educacional"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-6">
          {state?.error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
              {state.error}
            </div>
          )}

          {state?.success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md text-sm">
              {state.success}
            </div>
          )}

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="title">Título do Evento *</Label>
              <Input id="title" name="title" defaultValue={event?.title} placeholder="Ex: Workshop de React" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="event_type">Tipo de Evento *</Label>
              <Select name="event_type" defaultValue={event?.event_type} required>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="workshop">Workshop</SelectItem>
                  <SelectItem value="seminar">Seminário</SelectItem>
                  <SelectItem value="course">Curso</SelectItem>
                  <SelectItem value="conference">Conferência</SelectItem>
                  <SelectItem value="webinar">Webinar</SelectItem>
                  <SelectItem value="training">Treinamento</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={event?.description || ""}
              placeholder="Descreva o evento, objetivos e conteúdo..."
              rows={4}
            />
          </div>

          {/* Category and Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="category_id">Categoria</Label>
              <Select name="category_id" defaultValue={event?.event_categories?.id}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status *</Label>
              <Select name="status" defaultValue={event?.status || "PENDENTE"} required>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDENTE">Pendente</SelectItem>
                  <SelectItem value="CONFIRMADO">Confirmado</SelectItem>
                  <SelectItem value="ADIADO">Adiado</SelectItem>
                  <SelectItem value="CANCELADO">Cancelado</SelectItem>
                  <SelectItem value="CONCLUIDO">Concluído</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Turno e Cidade */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="turno">Turno</Label>
              <Select name="turno" defaultValue="MANHA">
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o turno" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MANHA">Manhã</SelectItem>
                  <SelectItem value="TARDE">Tarde</SelectItem>
                  <SelectItem value="NOITE">Noite</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cidade">Cidade</Label>
              <Input
                id="cidade"
                name="cidade"
                defaultValue="São Paulo"
                placeholder="Ex: São Paulo"
              />
            </div>
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="start_date">Data e Hora de Início *</Label>
              <Input
                id="start_date"
                name="start_date"
                type="datetime-local"
                defaultValue={event ? formatDateTimeLocal(event.start_date) : ""}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="end_date">Data e Hora de Término *</Label>
              <Input
                id="end_date"
                name="end_date"
                type="datetime-local"
                defaultValue={event ? formatDateTimeLocal(event.end_date) : ""}
                required
              />
            </div>
          </div>

          {/* Location */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Switch id="is_online" name="is_online" defaultChecked={event?.is_online || false} />
              <Label htmlFor="is_online">Evento Online</Label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="location">Local</Label>
                <Input
                  id="location"
                  name="location"
                  defaultValue={event?.location || ""}
                  placeholder="Ex: Auditório Principal"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="local_texto">Detalhes do Local</Label>
                <Input
                  id="local_texto"
                  name="local_texto"
                  defaultValue=""
                  placeholder="Ex: Sala 101 - Prédio A"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="online_link">Link Online (se aplicável)</Label>
              <Input
                id="online_link"
                name="online_link"
                type="url"
                defaultValue={event?.online_link || ""}
                placeholder="https://meet.google.com/..."
              />
            </div>
          </div>

          {/* Participants and Price */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="max_participants">Máximo de Participantes</Label>
              <Input
                id="max_participants"
                name="max_participants"
                type="number"
                min="1"
                defaultValue={event?.max_participants || ""}
                placeholder="Ex: 30"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Preço (R$)</Label>
              <Input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                defaultValue={event?.price || 0}
                placeholder="0.00"
              />
            </div>
          </div>

          {/* Instructor Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Informações do Instrutor</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="instructor_name">Nome do Instrutor</Label>
                <Input
                  id="instructor_name"
                  name="instructor_name"
                  defaultValue={event?.instructor_name || ""}
                  placeholder="Ex: João Silva"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="instructor_email">Email do Instrutor</Label>
                <Input
                  id="instructor_email"
                  name="instructor_email"
                  type="email"
                  defaultValue={event?.instructor_email || ""}
                  placeholder="instrutor@email.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="instructor_bio">Biografia do Instrutor</Label>
              <Textarea
                id="instructor_bio"
                name="instructor_bio"
                defaultValue=""
                placeholder="Experiência e qualificações do instrutor..."
                rows={3}
              />
            </div>
          </div>

          {/* Additional Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Informações Adicionais</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="requirements">Pré-requisitos</Label>
                <Textarea
                  id="requirements"
                  name="requirements"
                  defaultValue=""
                  placeholder="Conhecimentos necessários para participar..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="materials">Materiais Necessários</Label>
                <Textarea
                  id="materials"
                  name="materials"
                  defaultValue=""
                  placeholder="Lista de materiais que os participantes devem trazer..."
                  rows={3}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="certificate_available"
                  name="certificate_available"
                  defaultChecked={event?.certificate_available || false}
                />
                <Label htmlFor="certificate_available">Certificado Disponível</Label>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-4 pt-6 border-t">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => router.push("/dashboard")}
            >
              <X className="mr-2 h-4 w-4" />
              Cancelar
            </Button>
            <SubmitButton isEditing={isEditing} />
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
