"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { 
  Users, 
  Search, 
  Plus, 
  X, 
  Edit, 
  ExternalLink,
  UserPlus,
  Trash2
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { eventTeamService, EventTeamMember, EventRole } from "@/lib/services/event-team-service"
import { UserProfile } from "@/lib/types/auth"
import { useAuth } from "@/hooks/use-auth"
import { toast } from "sonner"
import Link from "next/link"

interface EventTeamCardProps {
  eventId: string
  canEdit?: boolean
}

const ROLES = [
  { value: "instrutor", label: "Instrutor" },
  { value: "apoio", label: "Apoio" }
]

export function EventTeamCard({ eventId, canEdit = true }: EventTeamCardProps) {
  const { user } = useAuth()
  const [teamMembers, setTeamMembers] = useState<EventTeamMember[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [availableUsers, setAvailableUsers] = useState<UserProfile[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [selectedRole, setSelectedRole] = useState<string>("")

  useEffect(() => {
    loadTeamMembers()
  }, [eventId])

  useEffect(() => {
    if (searchTerm.length > 2) {
      searchUsers()
    } else {
      setAvailableUsers([])
    }
  }, [searchTerm])

  const loadTeamMembers = async () => {
    try {
      setIsLoading(true)
      const members = await eventTeamService.getEventTeam(eventId)
      setTeamMembers(members)
    } catch (error) {
      console.error('Erro ao carregar equipe:', error)
      toast.error('Erro ao carregar equipe do evento')
    } finally {
      setIsLoading(false)
    }
  }

  const searchUsers = async () => {
    try {
      setIsSearching(true)
      const users = await eventTeamService.searchAvailableUsers(eventId, searchTerm)
      setAvailableUsers(users)
    } catch (error) {
      console.error('Erro ao buscar usuários:', error)
      toast.error('Erro ao buscar usuários')
    } finally {
      setIsSearching(false)
    }
  }

  const handleAddMember = async (userId: string) => {
    try {
      await eventTeamService.addTeamMember(eventId, userId, selectedRole as EventRole || undefined)
      toast.success('Membro adicionado à equipe!')
      setIsAddModalOpen(false)
      setSearchTerm("")
      setSelectedRole("")
      setAvailableUsers([])
      loadTeamMembers()
    } catch (error) {
      console.error('Erro ao adicionar membro:', error)
      toast.error(error instanceof Error ? error.message : 'Erro ao adicionar membro')
    }
  }

  const handleRemoveMember = async (userId: string) => {
    if (!confirm('Tem certeza que deseja remover este membro da equipe?')) {
      return
    }

    try {
      // Encontrar o membro para obter o participation ID
      const member = teamMembers.find(m => m.user_id === userId)
      if (!member) {
        toast.error('Membro não encontrado')
        return
      }

      await eventTeamService.removeTeamMember(member.id)
      toast.success('Membro removido da equipe!')
      loadTeamMembers()
    } catch (error) {
      console.error('Erro ao remover membro:', error)
      toast.error('Erro ao remover membro')
    }
  }

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      // Encontrar o membro para obter o participation ID
      const member = teamMembers.find(m => m.user_id === userId)
      if (!member) {
        toast.error('Membro não encontrado')
        return
      }

      await eventTeamService.updateMemberRole(member.id, newRole as EventRole)
      toast.success('Papel atualizado!')
      loadTeamMembers()
    } catch (error) {
      console.error('Erro ao atualizar papel:', error)
      toast.error('Erro ao atualizar papel')
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const getRoleColor = (role?: string) => {
    switch (role?.toLowerCase()) {
      case 'instrutor':
        return 'bg-purple-100 text-purple-800'
      case 'apoio':
        return 'bg-orange-100 text-orange-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Users className="h-5 w-5" />
            <span>Equipe do Evento</span>
          </CardTitle>
          {canEdit && (
            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Adicionar
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Adicionar Membro à Equipe</DialogTitle>
                  <DialogDescription>
                    Busque e adicione membros para atuar neste evento
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar por nome ou email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>

                  <Select value={selectedRole} onValueChange={setSelectedRole}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecionar papel (opcional)" />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((role) => (
                        <SelectItem key={role.value} value={role.value}>
                          {role.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {isSearching && (
                    <div className="text-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                    </div>
                  )}

                  {availableUsers.length > 0 && (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {availableUsers.map((user) => (
                        <div
                          key={user.id}
                          className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50"
                        >
                          <div className="flex items-center space-x-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={user.avatar_url} alt={user.nome} />
                              <AvatarFallback className="text-xs">
                                {getInitials(user.nome)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-sm">{user.nome}</p>
                              <p className="text-xs text-muted-foreground">{user.cargo}</p>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => handleAddMember(user.id)}
                          >
                            <Plus className="h-3 w-3 mr-1" />
                            Adicionar
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {searchTerm.length > 2 && availableUsers.length === 0 && !isSearching && (
                    <p className="text-center text-muted-foreground py-4">
                      Nenhum usuário encontrado
                    </p>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          </div>
        ) : teamMembers.length === 0 ? (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Nenhum membro na equipe</p>
            {canEdit && (
              <p className="text-sm text-muted-foreground mt-2">
                Clique em "Adicionar" para incluir membros na equipe
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {teamMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <Avatar>
                    <AvatarImage src={member.user?.avatar_url} alt={member.user?.nome} />
                    <AvatarFallback>
                      {member.user?.nome ? getInitials(member.user.nome) : 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-medium">{member.user?.nome}</h4>
                      <Link
                        href={`/equipe/${member.user_id}`}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                    <p className="text-sm text-muted-foreground">{member.user?.cargo}</p>
                    {member.user?.area && (
                      <p className="text-xs text-muted-foreground">{member.user.area}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {member.role && (
                    <Badge variant="secondary" className={getRoleColor(member.role)}>
                      {member.role}
                    </Badge>
                  )}
                  
                  {canEdit && (
                    <div className="flex items-center space-x-1">
                      <Select
                        value={member.role || ""}
                        onValueChange={(value) => handleUpdateRole(member.user_id, value)}
                      >
                        <SelectTrigger className="w-24 h-8">
                          <Edit className="h-3 w-3" />
                        </SelectTrigger>
                        <SelectContent>
                          {ROLES.map((role) => (
                            <SelectItem key={role.value} value={role.value}>
                              {role.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRemoveMember(member.user_id)}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-800 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
