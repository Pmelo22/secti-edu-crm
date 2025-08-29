"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { PageHeader } from "@/components/navigation/main-navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CalendarDays, Mail, MapPin, Phone, User, Calendar, ExternalLink, Users, Award, Clock, ArrowLeft } from "lucide-react"
import { UserProfile, UserEventSummary } from "@/lib/types/auth"
import { ProfileService } from "@/lib/services/profile-service"
import { useAuth } from "@/hooks/use-auth"
import { motion } from "framer-motion"
import { toast } from "sonner"
import Link from "next/link"

export default function UserProfilePage() {
  const params = useParams()
  const router = useRouter()
  const { user: currentUser, isAuthenticated } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [futureEvents, setFutureEvents] = useState<UserEventSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingEvents, setIsLoadingEvents] = useState(true)
  
  const userId = params.id as string
  const isOwnProfile = currentUser?.id === userId

  // Verificar autenticação
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
  }, [isAuthenticated, router])

  // Carregar perfil do usuário
  useEffect(() => {
    async function loadProfile() {
      if (!userId) return

      try {
        setIsLoading(true)
        const profileData = await ProfileService.getUserProfile(userId)
        
        if (!profileData) {
          toast.error('Usuário não encontrado')
          router.push('/equipe')
          return
        }

        setProfile(profileData)
      } catch (error) {
        console.error('Erro ao carregar perfil:', error)
        toast.error('Erro ao carregar perfil do usuário')
      } finally {
        setIsLoading(false)
      }
    }

    loadProfile()
  }, [userId, router])

  // Carregar eventos futuros
  useEffect(() => {
    async function loadFutureEvents() {
      if (!userId) return

      try {
        setIsLoadingEvents(true)
        const events = await ProfileService.getUserFutureEvents(userId)
        setFutureEvents(events)
      } catch (error) {
        console.error('Erro ao carregar eventos futuros:', error)
      } finally {
        setIsLoadingEvents(false)
      }
    }

    loadFutureEvents()
  }, [userId])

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
        return <Award className="h-4 w-4" />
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

  if (!isAuthenticated) {
    return null
  }

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-96">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            <span className="text-muted-foreground">Carregando perfil...</span>
          </div>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-muted-foreground mb-2">
            Usuário não encontrado
          </h3>
          <p className="text-muted-foreground mb-4">
            O perfil solicitado não existe ou não está disponível.
          </p>
          <Button onClick={() => router.push('/equipe')}>
            Voltar para Equipe
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <PageHeader
        title={profile.nome}
        description={isOwnProfile ? "Seu perfil na equipe" : `Perfil de ${profile.nome}`}
        actions={
          <Button variant="outline" onClick={() => router.push('/equipe')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar para Equipe
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Coluna Principal - Informações do Perfil */}
        <div className="lg:col-span-1 space-y-6">
          {/* Card Principal do Perfil */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card>
              <CardHeader className="text-center">
                <div className="flex flex-col items-center space-y-4">
                  <Avatar className="h-24 w-24">
                    {profile.avatar_url ? (
                      <AvatarImage src={profile.avatar_url} alt={profile.nome} />
                    ) : (
                      <AvatarFallback className={`text-2xl font-bold ${
                        profile.cargo === 'Líder do Eixo' ? 'bg-blue-100 text-blue-700' :
                        profile.cargo === 'Especialista Técnico' ? 'bg-purple-100 text-purple-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {getInitials(profile.nome)}
                      </AvatarFallback>
                    )}
                  </Avatar>
                  
                  <div className="space-y-2">
                    <CardTitle className="text-2xl">{profile.nome}</CardTitle>
                    <div className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-full border ${getCargoColor(profile.cargo)}`}>
                      {getCargoIcon(profile.cargo)}
                      <span className="text-sm font-medium">{profile.cargo}</span>
                    </div>
                    {profile.area && (
                      <CardDescription className="text-center">
                        {profile.area}
                      </CardDescription>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Bio */}
                {profile.bio && (
                  <div className="text-center text-sm text-muted-foreground">
                    {profile.bio}
                  </div>
                )}

                {/* Informações de Contato */}
                <div className="space-y-3">
                  {profile.google_email && (
                    <div className="flex items-center space-x-3 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <span className="text-muted-foreground">Email Google:</span>
                        <span className="ml-2">{profile.google_email}</span>
                      </div>
                    </div>
                  )}
                  
                  {profile.cidade && (
                    <div className="flex items-center space-x-3 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <span className="text-muted-foreground">Cidade:</span>
                        <span className="ml-2">{profile.cidade}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Estatísticas */}
                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">
                      {profile.eventos_mes}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Eventos este mês
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-secondary-foreground">
                      {profile.eventos_total}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Total de eventos
                    </div>
                  </div>
                </div>

                {/* Informações Adicionais */}
                <div className="pt-4 border-t space-y-2 text-xs text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Membro desde:</span>
                    <span>{new Date(profile.criado_em).toLocaleDateString('pt-BR')}</span>
                  </div>
                  {profile.ultimo_login && (
                    <div className="flex justify-between">
                      <span>Último acesso:</span>
                      <span>{new Date(profile.ultimo_login).toLocaleDateString('pt-BR')}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Status:</span>
                    <Badge variant={profile.ativo ? "default" : "secondary"} className="text-xs">
                      {profile.ativo ? "Ativo" : "Inativo"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Coluna de Conteúdo - Eventos */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>Eventos Futuros</span>
                </CardTitle>
                <CardDescription>
                  Eventos confirmados de {isOwnProfile ? 'você' : profile.nome}
                </CardDescription>
              </CardHeader>

              <CardContent>
                {isLoadingEvents ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                      <span className="text-sm text-muted-foreground">Carregando eventos...</span>
                    </div>
                  </div>
                ) : futureEvents.length === 0 ? (
                  <div className="text-center py-8">
                    <CalendarDays className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-muted-foreground mb-2">
                      Nenhum evento futuro
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      {isOwnProfile 
                        ? "Você ainda não está participando de nenhum evento futuro." 
                        : `${profile.nome} não está participando de nenhum evento futuro.`
                      }
                    </p>
                    <Button asChild>
                      <Link href="/eventos">
                        <Calendar className="h-4 w-4 mr-2" />
                        Ver Eventos Disponíveis
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {futureEvents.map((event, index) => (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                      >
                        <Card className="hover:shadow-md transition-shadow duration-200">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 space-y-2">
                                <div className="flex items-center space-x-2">
                                  <Badge variant="outline" className="text-xs">
                                    {event.categoria}
                                  </Badge>
                                  <span className="text-xs text-muted-foreground">
                                    {event.dia_semana} {event.data_formatada}
                                  </span>
                                </div>
                                
                                <h4 className="font-semibold text-sm">
                                  {event.title}
                                </h4>
                                
                                <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                                  <div className="flex items-center space-x-1">
                                    <Clock className="h-3 w-3" />
                                    <span>{event.horario}</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <MapPin className="h-3 w-3" />
                                    <span>{event.local_texto}</span>
                                  </div>
                                  {event.cidade && (
                                    <span>• {event.cidade}</span>
                                  )}
                                </div>
                              </div>
                              
                              <Button size="sm" variant="outline" asChild>
                                <Link href={`/eventos/${event.id}`}>
                                  <ExternalLink className="h-3 w-3" />
                                </Link>
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                    
                    {futureEvents.length > 5 && (
                      <div className="text-center pt-4">
                        <Button variant="outline" asChild>
                          <Link href="/eventos">
                            Ver Todos os Eventos
                          </Link>
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
