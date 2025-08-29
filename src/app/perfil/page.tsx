"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { PageHeader } from "@/components/navigation/main-navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { User, Upload, Camera, Save, ArrowLeft, Mail, MapPin, Building, Loader2 } from "lucide-react"
import { UserProfile } from "@/lib/types/auth"
import { ProfileService } from "@/lib/services/profile-service"
import { useAuth } from "@/hooks/use-auth"
import { motion } from "framer-motion"
import { toast } from "sonner"
import Link from "next/link"

export default function EditProfilePage() {
  const router = useRouter()
  const { user: currentUser, isAuthenticated } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  
  // Estados do formulário
  const [formData, setFormData] = useState({
    nome: '',
    google_email: '',
    cidade: '',
    bio: ''
  })

  // Verificar autenticação
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
  }, [isAuthenticated, router])

  // Carregar perfil do usuário atual
  useEffect(() => {
    async function loadProfile() {
      if (!currentUser?.id) return

      try {
        setIsLoading(true)
        const profileData = await ProfileService.getUserProfile(currentUser.id)
        
        if (!profileData) {
          toast.error('Erro ao carregar seu perfil')
          return
        }

        setProfile(profileData)
        setFormData({
          nome: profileData.nome || '',
          google_email: profileData.google_email || '',
          cidade: profileData.cidade || '',
          bio: profileData.bio || ''
        })
      } catch (error) {
        console.error('Erro ao carregar perfil:', error)
        toast.error('Erro ao carregar perfil')
      } finally {
        setIsLoading(false)
      }
    }

    loadProfile()
  }, [currentUser])

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !currentUser?.id) return

    // Validar tipo de arquivo
    if (!file.type.startsWith('image/')) {
      toast.error('Por favor, selecione apenas arquivos de imagem')
      return
    }

    // Validar tamanho do arquivo (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('A imagem deve ter no máximo 5MB')
      return
    }

    try {
      setIsUploadingAvatar(true)
      const avatarUrl = await ProfileService.uploadAvatar(currentUser.id, file)
      
      if (avatarUrl && profile) {
        setProfile({
          ...profile,
          avatar_url: avatarUrl
        })
        toast.success('Avatar atualizado com sucesso!')
      } else {
        toast.error('Falha ao atualizar avatar')
      }
    } catch (error: any) {
      console.error('Erro ao fazer upload do avatar:', error)
      const errorMessage = error?.message || 'Erro ao atualizar avatar'
      toast.error(errorMessage)
    } finally {
      setIsUploadingAvatar(false)
    }
  }

  const handleSave = async () => {
    if (!currentUser?.id || !profile) return

    // Validação simples
    if (!formData.nome.trim()) {
      toast.error('Nome é obrigatório')
      return
    }

    // Validar email se preenchido
    if (formData.google_email && !formData.google_email.includes('@')) {
      toast.error('Email inválido')
      return
    }

    try {
      setIsSaving(true)
      
      const updateData = {
        nome: formData.nome.trim(),
        google_email: formData.google_email.trim() || undefined,
        cidade: formData.cidade.trim() || undefined,
        bio: formData.bio.trim() || undefined
      }

      const success = await ProfileService.updateUserProfile(currentUser.id, updateData)
      
      if (success) {
        // Atualizar estado local
        setProfile({
          ...profile,
          ...updateData
        })
        
        toast.success('Perfil atualizado com sucesso!')
        
        // Redirecionar para o perfil
        setTimeout(() => {
          router.push(`/equipe/${currentUser.id}`)
        }, 1000)
      } else {
        toast.error('Falha ao atualizar perfil')
      }
    } catch (error: any) {
      console.error('Erro ao salvar perfil:', error)
      const errorMessage = error?.message || 'Erro ao salvar perfil'
      toast.error(errorMessage)
    } finally {
      setIsSaving(false)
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
            Erro ao carregar perfil
          </h3>
          <p className="text-muted-foreground mb-4">
            Não foi possível carregar suas informações.
          </p>
          <Button onClick={() => router.push('/dashboard')}>
            Voltar ao Dashboard
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <PageHeader
        title="Editar Perfil"
        description="Atualize suas informações pessoais"
        breadcrumb={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Equipe", href: "/equipe" },
          { label: "Meu Perfil", href: `/equipe/${currentUser?.id}` },
          { label: "Editar" }
        ]}
        actions={
          <Button variant="outline" asChild>
            <Link href={`/equipe/${currentUser?.id}`}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Coluna do Avatar */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card>
              <CardHeader className="text-center">
                <CardTitle>Foto do Perfil</CardTitle>
                <CardDescription>
                  Atualize sua foto de perfil
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <div className="flex flex-col items-center space-y-4">
                  <div className="relative">
                    <Avatar className="h-32 w-32">
                      {profile.avatar_url ? (
                        <AvatarImage src={profile.avatar_url} alt={profile.nome} />
                      ) : (
                        <AvatarFallback className={`text-3xl font-bold ${
                          profile.cargo === 'Líder do Eixo' ? 'bg-blue-100 text-blue-700' :
                          profile.cargo === 'Especialista Técnico' ? 'bg-purple-100 text-purple-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {getInitials(profile.nome)}
                        </AvatarFallback>
                      )}
                    </Avatar>
                    
                    {isUploadingAvatar && (
                      <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                        <Loader2 className="h-6 w-6 text-white animate-spin" />
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingAvatar}
                    variant="outline"
                    className="w-full"
                  >
                    {isUploadingAvatar ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        <Camera className="h-4 w-4 mr-2" />
                        Alterar Foto
                      </>
                    )}
                  </Button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />

                  <div className="text-xs text-muted-foreground text-center">
                    Formatos aceitos: JPG, PNG, GIF<br />
                    Tamanho máximo: 5MB
                  </div>
                </div>

                {/* Informações Fixas */}
                <div className="space-y-4 pt-4 border-t">
                  <div className="text-center">
                    <Badge className={getCargoColor(profile.cargo)}>
                      {profile.cargo}
                    </Badge>
                    {profile.area && (
                      <p className="text-sm text-muted-foreground mt-2">
                        {profile.area}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-primary">
                        {profile.eventos_mes}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Este mês
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-secondary-foreground">
                        {profile.eventos_total}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Total
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Coluna do Formulário */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Informações Pessoais</CardTitle>
                <CardDescription>
                  Atualize suas informações de contato e perfil
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Nome */}
                <div className="space-y-2">
                  <Label htmlFor="nome" className="flex items-center space-x-2">
                    <User className="h-4 w-4" />
                    <span>Nome Completo *</span>
                  </Label>
                  <Input
                    id="nome"
                    value={formData.nome}
                    onChange={(e) => handleInputChange('nome', e.target.value)}
                    placeholder="Seu nome completo"
                    required
                  />
                </div>

                {/* Email Google */}
                <div className="space-y-2">
                  <Label htmlFor="google_email" className="flex items-center space-x-2">
                    <Mail className="h-4 w-4" />
                    <span>Email Google (Opcional)</span>
                  </Label>
                  <Input
                    id="google_email"
                    type="email"
                    value={formData.google_email}
                    onChange={(e) => handleInputChange('google_email', e.target.value)}
                    placeholder="seuemail@gmail.com"
                  />
                  <p className="text-xs text-muted-foreground">
                    Email usado para sincronização com Google Calendar
                  </p>
                </div>

                {/* Cidade */}
                <div className="space-y-2">
                  <Label htmlFor="cidade" className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4" />
                    <span>Cidade (Opcional)</span>
                  </Label>
                  <Input
                    id="cidade"
                    value={formData.cidade}
                    onChange={(e) => handleInputChange('cidade', e.target.value)}
                    placeholder="Sua cidade"
                  />
                </div>

                {/* Bio */}
                <div className="space-y-2">
                  <Label htmlFor="bio" className="flex items-center space-x-2">
                    <Building className="h-4 w-4" />
                    <span>Bio/Descrição (Opcional)</span>
                  </Label>
                  <Textarea
                    id="bio"
                    value={formData.bio}
                    onChange={(e) => handleInputChange('bio', e.target.value)}
                    placeholder="Conte um pouco sobre você, suas especialidades ou interesses..."
                    rows={4}
                    maxLength={500}
                  />
                  <p className="text-xs text-muted-foreground">
                    {formData.bio.length}/500 caracteres
                  </p>
                </div>

                {/* Informações Read-only */}
                <div className="space-y-4 pt-4 border-t">
                  <h4 className="font-medium text-sm text-muted-foreground">
                    Informações do Sistema (não editáveis)
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Email de Login:</span>
                      <div className="font-medium">{currentUser?.email}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Cargo:</span>
                      <div className="font-medium">{profile.cargo}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Área:</span>
                      <div className="font-medium">{profile.area || 'Não definida'}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Membro desde:</span>
                      <div className="font-medium">
                        {new Date(profile.criado_em).toLocaleDateString('pt-BR')}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Botões de Ação */}
                <div className="flex justify-end space-x-4 pt-6 border-t">
                  <Button variant="outline" asChild>
                    <Link href={`/equipe/${currentUser?.id}`}>
                      Cancelar
                    </Link>
                  </Button>
                  
                  <Button 
                    onClick={handleSave}
                    disabled={isSaving || !formData.nome.trim()}
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Salvar Alterações
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
