"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/use-auth"
import { PageHeader } from "@/components/navigation/main-navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Users, MapPin, Mail, User, Building2, Eye } from "lucide-react"
import { UserProfile } from "@/lib/types/auth"
import { ProfileService } from "@/lib/services/profile-service"
import { motion } from "framer-motion"
import { toast } from "sonner"
import Link from "next/link"

export default function EquipePage() {
  const [profiles, setProfiles] = useState<UserProfile[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { user: currentUser, isAuthenticated } = useAuth()

  // Carregar perfis da equipe
  useEffect(() => {
    async function loadProfiles() {
      try {
        setIsLoading(true)
        const data = await ProfileService.getAllUserProfiles()
        setProfiles(data)
      } catch (error) {
        console.error('Erro ao carregar equipe:', error)
        toast.error('Erro ao carregar informações da equipe')
      } finally {
        setIsLoading(false)
      }
    }

    if (isAuthenticated) {
      loadProfiles()
    }
  }, [isAuthenticated])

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
        return <User className="h-4 w-4" />
      case 'Especialista Técnico':
        return <Building2 className="h-4 w-4" />
      case 'Estagiário':
        return <Users className="h-4 w-4" />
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

  // Obter lista única de cidades para filtro
  const uniqueCidades = Array.from(new Set(
    profiles
      .filter(p => p.cidade)
      .map(p => p.cidade!)
  )).sort()

  if (!isAuthenticated) {
    return null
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
      />

      {/* Lista de Membros */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {profiles.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold text-muted-foreground mb-2">
              Nenhum membro cadastrado
            </h3>
            <p className="text-muted-foreground mb-4">
              Aguarde o carregamento dos dados da equipe.
            </p>
          </div>
        ) : (
          profiles
            .sort((a, b) => {
              // Ordenar por hierarquia de cargo, depois por eventos deste mês
              const hierarchy: Record<string, number> = {
                'Líder do Eixo': 1,
                'Especialista Técnico': 2,
                'Estagiário': 3
              }
              
              const cargoComparison = (hierarchy[a.cargo] || 999) - (hierarchy[b.cargo] || 999)
              if (cargoComparison !== 0) return cargoComparison
              
              // Se mesmo cargo, ordenar por eventos deste mês
              return b.eventos_mes - a.eventos_mes
            })
            .map((profile, index) => (
            <motion.div
              key={profile.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.3 }}
            >
              <Card className={`h-full hover:shadow-lg transition-all duration-200 cursor-pointer ${
                profile.id === currentUser?.id ? 'ring-2 ring-blue-200 bg-blue-50/50' : ''
              }`}>
                <Link href={`/equipe/${profile.id}`} className="block h-full">
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-16 w-16">
                        {profile.avatar_url ? (
                          <AvatarImage src={profile.avatar_url} alt={profile.nome} />
                        ) : (
                          <AvatarFallback className={`text-lg font-semibold ${
                            profile.cargo === 'Líder do Eixo' ? 'bg-blue-100 text-blue-700' :
                            profile.cargo === 'Especialista Técnico' ? 'bg-purple-100 text-purple-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {getInitials(profile.nome)}
                          </AvatarFallback>
                        )}
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg truncate flex items-center space-x-2">
                          <span>{profile.nome}</span>
                          {profile.id === currentUser?.id && (
                            <Badge variant="outline" className="text-xs">
                              Você
                            </Badge>
                          )}
                        </CardTitle>
                        <CardDescription className="truncate">
                          {profile.area || profile.cargo}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Cargo e Status */}
                    <div className="flex items-center justify-between">
                      <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full border ${getCargoColor(profile.cargo)}`}>
                        {getCargoIcon(profile.cargo)}
                        <span className="text-sm font-medium">{profile.cargo}</span>
                      </div>
                      <Badge variant={profile.ativo ? "default" : "secondary"}>
                        {profile.ativo ? "Ativo" : "Inativo"}
                      </Badge>
                    </div>

                    {/* Bio (se disponível) */}
                    {profile.bio && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {profile.bio}
                      </p>
                    )}

                    {/* Informações de Contato */}
                    <div className="space-y-2 text-sm">
                      {profile.google_email && (
                        <div className="flex items-center space-x-2 text-muted-foreground">
                          <Mail className="h-3 w-3" />
                          <span className="truncate">{profile.google_email}</span>
                        </div>
                      )}
                      {profile.cidade && (
                        <div className="flex items-center space-x-2 text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          <span>{profile.cidade}</span>
                        </div>
                      )}
                    </div>

                    {/* Estatísticas de Eventos */}
                    <div className="grid grid-cols-2 gap-4 pt-3 border-t">
                      <div className="text-center">
                        <div className="text-xl font-bold text-primary">
                          {profile.eventos_mes}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Este mês
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-secondary-foreground">
                          {profile.eventos_total}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Total
                        </div>
                      </div>
                    </div>

                    {/* Indicador de Perfil */}
                    <div className="flex items-center justify-between pt-2 border-t">
                      <span className="text-xs text-muted-foreground">
                        Membro desde {new Date(profile.criado_em).toLocaleDateString('pt-BR')}
                      </span>
                      <div className="flex items-center space-x-1 text-primary">
                        <Eye className="h-3 w-3" />
                        <span className="text-xs">Ver perfil</span>
                      </div>
                    </div>
                  </CardContent>
                </Link>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* Estatísticas da Equipe */}
      {profiles.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Estatísticas da Equipe</span>
              </CardTitle>
              <CardDescription>
                Resumo da composição e atividade da equipe
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {profiles.length}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Total
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {profiles.filter(p => p.ativo).length}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Ativos
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {profiles.filter(p => p.cargo === 'Especialista Técnico').length}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Especialistas
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-amber-600">
                    {profiles.filter(p => p.cargo === 'Estagiário').length}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Estagiários
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-rose-600">
                    {profiles.reduce((acc, p) => acc + p.eventos_mes, 0)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Eventos/Mês
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-indigo-600">
                    {profiles.reduce((acc, p) => acc + p.eventos_total, 0)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Total de Eventos
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  )
}
