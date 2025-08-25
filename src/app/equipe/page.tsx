"use client"

import { useState, useEffect } from "react"
import { PageHeader } from "@/components/navigation/main-navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Search, Users, Mail, Phone, Edit, Trash2, User } from "lucide-react"
import { Equipe } from "@/lib/types/events"
import { motion } from "framer-motion"
import { useToast } from "@/hooks/use-toast"

// Mock data local para equipe
const getMockEquipe = (): Equipe[] => [
  {
    id: "1",
    nome: "Ana Silva Santos",
    funcao: "Coordenadora Pedagógica",
    email: "ana.santos@secti.edu.br",
    telefone: "11987654321",
    avatar_url: "/avatars/ana.jpg",
    ativo: true,
    created_at: "2024-01-01T00:00:00Z"
  },
  {
    id: "2",
    nome: "Carlos Eduardo Lima",
    funcao: "Instrutor de Tecnologia",
    email: "carlos.lima@secti.edu.br",
    telefone: "11987654322",
    avatar_url: "/avatars/carlos.jpg",
    ativo: true,
    created_at: "2024-01-15T00:00:00Z"
  },
  {
    id: "3",
    nome: "Maria Santos",
    funcao: "Designer Instrucional",
    email: "maria.santos@secti.edu.br",
    telefone: "11987654323",
    avatar_url: "/avatars/maria.jpg",
    ativo: true,
    created_at: "2024-02-01T00:00:00Z"
  }
]

export default function EquipePage() {
  const [equipe, setEquipe] = useState<Equipe[]>([])
  const [filteredEquipe, setFilteredEquipe] = useState<Equipe[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingMember, setEditingMember] = useState<Equipe | null>(null)
  const { toast } = useToast()

  // Carregar equipe
  useEffect(() => {
    async function loadEquipe() {
      try {
        setIsLoading(true)
        const data = getMockEquipe()
        setEquipe(data)
        setFilteredEquipe(data)
      } catch (error) {
        console.error('Erro ao carregar equipe:', error)
        toast({
          title: "Erro",
          description: "Não foi possível carregar a equipe.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadEquipe()
  }, [toast])

  // Filtrar equipe
  useEffect(() => {
    let filtered = equipe

    if (searchTerm) {
      filtered = filtered.filter(member =>
        member.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.funcao?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.email?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    setFilteredEquipe(filtered)
  }, [equipe, searchTerm])

  const handleAddMember = () => {
    toast({
      title: "Funcionalidade em desenvolvimento",
      description: "A adição de membros será implementada em breve.",
    })
    setIsAddModalOpen(false)
  }

  const handleEditMember = (member: Equipe) => {
    setEditingMember(member)
    toast({
      title: "Funcionalidade em desenvolvimento",
      description: "A edição de membros será implementada em breve.",
    })
  }

  const handleDeleteMember = (member: Equipe) => {
    toast({
      title: "Funcionalidade em desenvolvimento",
      description: "A exclusão de membros será implementada em breve.",
    })
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-96">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            <span className="text-muted-foreground">Carregando equipe...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <PageHeader
        title="Equipe"
        description="Gerencie os membros da equipe responsáveis pelos eventos educacionais"
        breadcrumb={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Equipe" }
        ]}
        actions={
          <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Membro
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Adicionar Novo Membro</DialogTitle>
                <DialogDescription>
                  Preencha as informações do novo membro da equipe.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Nome
                  </Label>
                  <Input
                    id="name"
                    placeholder="Nome completo"
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="function" className="text-right">
                    Função
                  </Label>
                  <Input
                    id="function"
                    placeholder="Ex: Coordenador, Instrutor..."
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="email" className="text-right">
                    E-mail
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="email@exemplo.com"
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="phone" className="text-right">
                    Telefone
                  </Label>
                  <Input
                    id="phone"
                    placeholder="(11) 99999-9999"
                    className="col-span-3"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleAddMember}>
                  Adicionar
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Search className="h-5 w-5" />
            <span>Buscar Membros</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome, função ou e-mail..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Badge variant="secondary">
              {filteredEquipe.length} membro{filteredEquipe.length !== 1 ? 's' : ''} encontrado{filteredEquipe.length !== 1 ? 's' : ''}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Membros */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEquipe.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold text-muted-foreground mb-2">
              {searchTerm ? "Nenhum membro encontrado" : "Nenhum membro cadastrado"}
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm
                ? "Tente ajustar os termos de busca."
                : "Adicione o primeiro membro da equipe para começar."
              }
            </p>
            {!searchTerm && (
              <Button onClick={() => setIsAddModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Primeiro Membro
              </Button>
            )}
          </div>
        ) : (
          filteredEquipe.map((member, index) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="h-full hover:shadow-lg transition-shadow duration-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={member.avatar_url || ""} alt={member.nome} />
                      <AvatarFallback>
                        {getInitials(member.nome)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">
                        {member.nome}
                      </CardTitle>
                      {member.funcao && (
                        <CardDescription className="truncate">
                          {member.funcao}
                        </CardDescription>
                      )}
                    </div>
                    <div className="flex items-center space-x-1">
                      <Badge variant={member.ativo ? "default" : "secondary"}>
                        {member.ativo ? "Ativo" : "Inativo"}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3">
                  {/* Informações de contato */}
                  <div className="space-y-2">
                    {member.email && (
                      <div className="flex items-center space-x-2 text-sm">
                        <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <a 
                          href={`mailto:${member.email}`}
                          className="text-blue-600 hover:underline truncate"
                        >
                          {member.email}
                        </a>
                      </div>
                    )}

                    {member.telefone && (
                      <div className="flex items-center space-x-2 text-sm">
                        <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <a 
                          href={`tel:${member.telefone}`}
                          className="text-blue-600 hover:underline"
                        >
                          {member.telefone}
                        </a>
                      </div>
                    )}

                    {!member.email && !member.telefone && (
                      <div className="text-sm text-muted-foreground">
                        Nenhuma informação de contato
                      </div>
                    )}
                  </div>

                  {/* Ações */}
                  <div className="flex items-center justify-between pt-3 border-t">
                    <div className="text-xs text-muted-foreground">
                      Desde {new Date(member.created_at).toLocaleDateString('pt-BR')}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditMember(member)}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteMember(member)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* Estatísticas */}
      {equipe.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Estatísticas da Equipe</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {equipe.length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Total de Membros
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {equipe.filter(m => m.ativo).length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Membros Ativos
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {new Set(equipe.map(m => m.funcao).filter(Boolean)).size}
                </div>
                <div className="text-sm text-muted-foreground">
                  Funções Diferentes
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-amber-600">
                  {equipe.filter(m => m.email && m.telefone).length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Contatos Completos
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
