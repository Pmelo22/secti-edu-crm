"use client"

import { useState, useEffect } from "react"
import { PageHeader } from "@/components/navigation/main-navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, Users, User, Edit, Trash2, UserPlus, Shield, Star, Award } from "lucide-react"
import { User as UserType } from "@/lib/types/auth"
import { AuthService } from "@/lib/auth/auth-service"
import { useAuth } from "@/hooks/use-auth"
import { motion } from "framer-motion"
import { useToast } from "@/hooks/use-toast"

export default function EquipePage() {
  const [usuarios, setUsuarios] = useState<UserType[]>([])
  const [filteredUsuarios, setFilteredUsuarios] = useState<UserType[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [cargoFilter, setCargoFilter] = useState<string>("todos")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<UserType | null>(null)
  const { user: currentUser } = useAuth()
  const { toast } = useToast()

  // Carregar usuários
  useEffect(() => {
    async function loadUsuarios() {
      try {
        setIsLoading(true)
        const data = await AuthService.getAllUsers()
        setUsuarios(data)
        setFilteredUsuarios(data)
      } catch (error) {
        console.error('Erro ao carregar usuários:', error)
        toast({
          title: "Erro",
          description: "Não foi possível carregar a equipe.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadUsuarios()
  }, [toast])

  // Filtrar usuários
  useEffect(() => {
    let filtered = usuarios

    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.cargo.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (cargoFilter !== "todos") {
      filtered = filtered.filter(user => user.cargo === cargoFilter)
    }

    // Ordenar por hierarquia de cargo
    filtered.sort((a, b) => {
      const hierarchy = {
        'Líder do Eixo': 1,
        'Especialista Técnico': 2,
        'Estagiário': 3
      }
      return hierarchy[a.cargo] - hierarchy[b.cargo]
    })

    setFilteredUsuarios(filtered)
  }, [usuarios, searchTerm, cargoFilter])

  const handleAddUser = () => {
    toast({
      title: "Funcionalidade em desenvolvimento",
      description: "A adição de usuários será implementada em breve.",
    })
    setIsAddModalOpen(false)
  }

  const handleEditUser = (user: UserType) => {
    setEditingUser(user)
    toast({
      title: "Funcionalidade em desenvolvimento",
      description: "A edição de usuários será implementada em breve.",
    })
  }

  const handleDeleteUser = (user: UserType) => {
    if (user.id === currentUser?.id) {
      toast({
        title: "Ação não permitida",
        description: "Você não pode excluir seu próprio usuário.",
        variant: "destructive",
      })
      return
    }

    toast({
      title: "Funcionalidade em desenvolvimento",
      description: "A exclusão de usuários será implementada em breve.",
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

  const getCargoIcon = (cargo: string) => {
    switch (cargo) {
      case 'Líder do Eixo':
        return <Shield className="h-4 w-4" />
      case 'Especialista Técnico':
        return <Star className="h-4 w-4" />
      case 'Estagiário':
        return <Award className="h-4 w-4" />
      default:
        return <User className="h-4 w-4" />
    }
  }

  const getCargoColor = (cargo: string) => {
    switch (cargo) {
      case 'Líder do Eixo':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'Especialista Técnico':
        return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'Estagiário':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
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
        title="Equipe do Eixo Educação"
        description="Conheça os membros da equipe responsáveis pelos eventos educacionais da SECTI"
        breadcrumb={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Equipe" }
        ]}
        actions={
          currentUser?.cargo === 'Líder do Eixo' && (
            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="h-4 w-4 mr-2" />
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
                    <Label htmlFor="username" className="text-right">
                      Usuário
                    </Label>
                    <Input
                      id="username"
                      placeholder="Ex: joao.silva"
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="cargo" className="text-right">
                      Cargo
                    </Label>
                    <Select>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Selecione o cargo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Estagiário">Estagiário</SelectItem>
                        <SelectItem value="Especialista Técnico">Especialista Técnico</SelectItem>
                        <SelectItem value="Líder do Eixo">Líder do Eixo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleAddUser}>
                    Adicionar
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )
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
          <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-4">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome, usuário ou cargo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={cargoFilter} onValueChange={setCargoFilter}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Filtrar por cargo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os cargos</SelectItem>
                <SelectItem value="Líder do Eixo">Líder do Eixo</SelectItem>
                <SelectItem value="Especialista Técnico">Especialista Técnico</SelectItem>
                <SelectItem value="Estagiário">Estagiário</SelectItem>
              </SelectContent>
            </Select>
            <Badge variant="secondary">
              {filteredUsuarios.length} membro{filteredUsuarios.length !== 1 ? 's' : ''} encontrado{filteredUsuarios.length !== 1 ? 's' : ''}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Membros */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsuarios.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold text-muted-foreground mb-2">
              {searchTerm || cargoFilter !== "todos" ? "Nenhum membro encontrado" : "Nenhum membro cadastrado"}
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || cargoFilter !== "todos"
                ? "Tente ajustar os filtros de busca."
                : "Adicione o primeiro membro da equipe para começar."
              }
            </p>
          </div>
        ) : (
          filteredUsuarios.map((user, index) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`h-full hover:shadow-lg transition-all duration-200 ${
                user.id === currentUser?.id ? 'ring-2 ring-blue-200 bg-blue-50/50' : ''
              }`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-14 w-14">
                      <AvatarFallback className={`text-lg font-semibold ${
                        user.cargo === 'Líder do Eixo' ? 'bg-blue-100 text-blue-700' :
                        user.cargo === 'Especialista Técnico' ? 'bg-purple-100 text-purple-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {getInitials(user.nome)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate flex items-center space-x-2">
                        <span>{user.nome}</span>
                        {user.id === currentUser?.id && (
                          <Badge variant="outline" className="text-xs">
                            Você
                          </Badge>
                        )}
                      </CardTitle>
                      <CardDescription className="truncate">
                        @{user.username}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Cargo */}
                  <div className="flex items-center justify-between">
                    <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full border ${getCargoColor(user.cargo)}`}>
                      {getCargoIcon(user.cargo)}
                      <span className="text-sm font-medium">{user.cargo}</span>
                    </div>
                    <Badge variant={user.ativo ? "default" : "secondary"}>
                      {user.ativo ? "Ativo" : "Inativo"}
                    </Badge>
                  </div>

                  {/* Informações */}
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Membro desde:</span>
                      <span>{new Date(user.criado_em).toLocaleDateString('pt-BR')}</span>
                    </div>
                    {user.ultimo_login && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Último acesso:</span>
                        <span>{new Date(user.ultimo_login).toLocaleDateString('pt-BR')}</span>
                      </div>
                    )}
                  </div>

                  {/* Ações */}
                  {(currentUser?.cargo === 'Líder do Eixo' || user.id === currentUser?.id) && (
                    <div className="flex items-center justify-end space-x-2 pt-3 border-t">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditUser(user)}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      {currentUser?.cargo === 'Líder do Eixo' && user.id !== currentUser?.id && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteUser(user)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* Estatísticas */}
      {usuarios.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Estatísticas da Equipe</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {usuarios.length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Total de Membros
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {usuarios.filter(u => u.ativo).length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Membros Ativos
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {usuarios.filter(u => u.cargo === 'Especialista Técnico').length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Especialistas
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-amber-600">
                  {usuarios.filter(u => u.cargo === 'Estagiário').length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Estagiários
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
