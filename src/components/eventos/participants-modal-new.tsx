"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { UserPlus, Search, Users, X, Edit, Loader2, Plus } from "lucide-react"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { toast } from "@/hooks/use-toast"

const participantSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório"),
  cpf: z.string().min(11, "CPF deve ter pelo menos 11 caracteres"),
})

type ExistingParticipant = {
  id: string
  nome: string
  cpf: string
  email?: string
  telefone?: string
  nascimento?: string
  escola?: string
  cidade?: string
  notas?: string
}

type EventParticipant = {
  id: string
  presente: boolean
  data_participacao: string
  participante: {
    id: string
    nome: string
    cpf: string
    email?: string
    telefone?: string
    nascimento?: string
    escola?: string
    cidade?: string
    notas?: string
  }
}

interface ParticipantsModalProps {
  eventId: string
  children?: React.ReactNode
}

export function ParticipantsModal({ eventId, children }: ParticipantsModalProps) {
  const [open, setOpen] = useState(false)
  const [participants, setParticipants] = useState<EventParticipant[]>([])
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [existingParticipants, setExistingParticipants] = useState<ExistingParticipant[]>([])
  const [searchingParticipants, setSearchingParticipants] = useState(false)
  const [participantSearchTerm, setParticipantSearchTerm] = useState("")

  const form = useForm<z.infer<typeof participantSchema>>({
    resolver: zodResolver(participantSchema),
    defaultValues: {
      nome: "",
      cpf: "",
    },
  })

  // Carregar participantes da API ao abrir o modal
  const loadParticipants = async () => {
    if (!open) return
    
    setLoading(true)
    try {
      const response = await fetch(`/api/events/${eventId}/participants`)
      const result = await response.json()
      
      if (result.success) {
        setParticipants(result.data || [])
      } else {
        toast({
          title: "Erro",
          description: "Não foi possível carregar os participantes.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Erro ao carregar participantes:", error)
      toast({
        title: "Erro",
        description: "Erro ao conectar com o servidor.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadParticipants()
  }, [open, eventId])

  // Buscar participantes existentes
  const searchExistingParticipants = async (query: string) => {
    if (!query.trim()) {
      setExistingParticipants([])
      return
    }
    
    setSearchingParticipants(true)
    try {
      const response = await fetch(`/api/participants?q=${encodeURIComponent(query)}&limit=10`)
      const result = await response.json()
      
      if (result.success) {
        // Filtrar participantes que já estão no evento
        const currentParticipantIds = participants.map(p => p.participante.id)
        const filtered = result.data.filter((p: ExistingParticipant) => 
          !currentParticipantIds.includes(p.id)
        )
        setExistingParticipants(filtered)
      }
    } catch (error) {
      console.error("Erro ao buscar participantes:", error)
    } finally {
      setSearchingParticipants(false)
    }
  }

  // Adicionar participante existente ao evento
  const addExistingParticipant = async (participant: ExistingParticipant) => {
    try {
      const response = await fetch(`/api/events/${eventId}/participants`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          participante_id: participant.id
        }),
      })

      const result = await response.json()
      
      if (result.success) {
        setParticipants(prev => [...prev, result.data])
        setParticipantSearchTerm("")
        setExistingParticipants([])
        setShowAddForm(false)
        toast({
          title: "Participante adicionado",
          description: `${participant.nome} foi adicionado ao evento.`,
        })
      } else {
        toast({
          title: "Erro",
          description: result.error || "Erro ao adicionar participante.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Erro ao adicionar participante:", error)
      toast({
        title: "Erro",
        description: "Erro ao conectar com o servidor.",
        variant: "destructive",
      })
    }
  }

  const addParticipant = async (data: z.infer<typeof participantSchema>) => {
    setSubmitting(true)
    try {
      const response = await fetch(`/api/events/${eventId}/participants`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      const result = await response.json()
      
      if (result.success) {
        setParticipants(prev => [...prev, result.data])
        form.reset()
        setShowAddForm(false)
        toast({
          title: "Participante adicionado",
          description: `${data.nome} foi adicionado ao evento.`,
        })
      } else {
        toast({
          title: "Erro",
          description: result.error || "Erro ao adicionar participante.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Erro ao adicionar participante:", error)
      toast({
        title: "Erro",
        description: "Erro ao conectar com o servidor.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const removeParticipant = async (participantId: string) => {
    try {
      const response = await fetch(`/api/events/${eventId}/participants/${participantId}`, {
        method: "DELETE",
      })

      const result = await response.json()
      
      if (result.success) {
        setParticipants(prev => prev.filter(p => p.id !== participantId))
        toast({
          title: "Participante removido",
          description: "Participante foi removido do evento.",
        })
      } else {
        toast({
          title: "Erro",
          description: result.error || "Erro ao remover participante.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Erro ao remover participante:", error)
      toast({
        title: "Erro",
        description: "Erro ao conectar com o servidor.",
        variant: "destructive",
      })
    }
  }

  const formatCPF = (cpf: string) => {
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1$2$3$4')
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" size="sm">
            <Users className="h-4 w-4 mr-2" />
            Participantes ({participants.length})
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader className="border-b pb-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-semibold text-center flex-1">
              Participantes
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(!isEditing)}
              className="p-2"
            >
              <Edit className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-center text-sm text-muted-foreground italic">
            "Nome da instituição"
          </p>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col space-y-4 py-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              Carregando...
            </div>
          ) : (
            <>
              {/* Lista de participantes */}
              <div className="flex-1 overflow-y-auto space-y-1 px-1">
                {participants.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>Nenhum participante adicionado ainda.</p>
                  </div>
                ) : (
                  participants.map((ep) => (
                    <div
                      key={ep.id}
                      className="flex items-center justify-between py-2 px-1 hover:bg-gray-50 rounded group"
                    >
                      <div className="flex-1">
                        <p className="text-sm">
                          {ep.participante.nome} {formatCPF(ep.participante.cpf)}
                        </p>
                      </div>
                      {isEditing && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeParticipant(ep.id)}
                          className="text-red-600 hover:text-red-700 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Formulário para adicionar participante */}
              {isEditing && (
                <div className="border-t pt-4 space-y-3">
                  {!showAddForm ? (
                    <div className="space-y-2">
                      {/* Buscar participante existente */}
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input
                          placeholder="Buscar participante existente..."
                          value={participantSearchTerm}
                          onChange={(e) => {
                            setParticipantSearchTerm(e.target.value)
                            searchExistingParticipants(e.target.value)
                          }}
                          className="pl-10 text-sm"
                        />
                        {searchingParticipants && (
                          <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 animate-spin" />
                        )}
                      </div>

                      {/* Lista de participantes encontrados */}
                      {existingParticipants.length > 0 && (
                        <div className="max-h-32 overflow-y-auto border rounded-md bg-white">
                          {existingParticipants.map((participant) => (
                            <div
                              key={participant.id}
                              className="p-2 hover:bg-gray-50 cursor-pointer border-b last:border-b-0 text-sm"
                              onClick={() => addExistingParticipant(participant)}
                            >
                              <p className="font-medium">{participant.nome}</p>
                              <p className="text-muted-foreground text-xs">CPF: {participant.cpf}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowAddForm(true)}
                        className="w-full text-sm"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Novo Participante
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium">Novo Participante</h4>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowAddForm(false)}
                          className="p-1"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <Form {...form}>
                        <form onSubmit={form.handleSubmit(addParticipant)} className="space-y-3">
                          <FormField
                            control={form.control}
                            name="nome"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm">Nome</FormLabel>
                                <FormControl>
                                  <Input placeholder="Nome completo" {...field} className="text-sm" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="cpf"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-sm">CPF</FormLabel>
                                <FormControl>
                                  <Input placeholder="00000000000" {...field} className="text-sm" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <Button type="submit" disabled={submitting} className="w-full text-sm">
                            {submitting ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Adicionando...
                              </>
                            ) : (
                              <>
                                <UserPlus className="h-4 w-4 mr-2" />
                                Adicionar
                              </>
                            )}
                          </Button>
                        </form>
                      </Form>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
