import { createClient } from "@/lib/supabase/client"
import { User, UserProfile, EventParticipation, UserEventSummary } from "@/lib/types/auth"

export class ProfileService {
  /**
   * Buscar perfil público de um usuário por ID
   */
  static async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const supabase = createClient()
      
      const { data: user, error: userError } = await supabase
        .from('usuarios')
        .select(`
          id,
          nome,
          cargo,
          area,
          cidade,
          bio,
          avatar_url,
          google_email,
          telefone,
          criado_em,
          ultimo_login,
          ativo
        `)
        .eq('id', userId)
        .single()

      if (userError || !user) {
        throw new Error(`Usuário não encontrado: ${userError?.message}`)
      }

      // Buscar estatísticas de eventos
      const stats = await this.getUserEventStats(userId)

      return {
        ...user,
        eventos_mes: stats.eventos_mes,
        eventos_total: stats.eventos_total
      }
    } catch (error) {
      console.error('Erro ao buscar perfil do usuário:', error)
      return null
    }
  }

  /**
   * Buscar todos os perfis para o diretório da equipe
   */
  static async getAllUserProfiles(): Promise<UserProfile[]> {
    try {
      const supabase = createClient()
      
      const { data: users, error } = await supabase
        .from('usuarios')
        .select(`
          id,
          nome,
          cargo,
          area,
          cidade,
          bio,
          avatar_url,
          google_email,
          telefone,
          criado_em,
          ultimo_login,
          ativo
        `)
        .eq('ativo', true)
        .order('cargo', { ascending: true })
        .order('nome', { ascending: true })

      if (error) {
        throw new Error(`Erro ao buscar usuários: ${error.message}`)
      }

      // Buscar estatísticas para todos os usuários
      const profilesWithStats = await Promise.all(
        (users || []).map(async (user) => {
          const stats = await this.getUserEventStats(user.id)
          return {
            ...user,
            eventos_mes: stats.eventos_mes,
            eventos_total: stats.eventos_total
          }
        })
      )

      return profilesWithStats
    } catch (error) {
      console.error('Erro ao buscar perfis da equipe:', error)
      return []
    }
  }

  /**
   * Atualizar perfil do usuário
   */
  static async updateUserProfile(userId: string, updates: Partial<User>): Promise<boolean> {
    try {
      const supabase = createClient()

      // Campos permitidos para atualização
      const allowedFields = [
        'nome', 'telefone', 'cidade', 'bio', 
        'google_email', 'area', 'avatar_url'
      ]
      
      const filteredUpdates = Object.keys(updates)
        .filter(key => allowedFields.includes(key))
        .reduce((obj, key) => {
          obj[key] = updates[key as keyof User]
          return obj
        }, {} as any)

      // Atualizar diretamente a tabela usuarios
      const { error } = await supabase
        .from('usuarios')
        .update(filteredUpdates)
        .eq('id', userId)

      if (error) {
        throw new Error(`Erro ao atualizar perfil: ${error.message}`)
      }

      return true
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error)
      return false
    }
  }

  /**
   * Marcar participação em evento
   */
  static async toggleEventParticipation(userId: string, eventId: string): Promise<{ success: boolean, participating: boolean }> {
    try {
      const supabase = createClient()

      // Verificar se já existe participação
      const { data: existing, error: checkError } = await supabase
        .from('event_participation')
        .select('id, status')
        .eq('user_id', userId)
        .eq('event_id', eventId)
        .single()

      if (checkError && checkError.code !== 'PGRST116') {
        throw new Error(`Erro ao verificar participação: ${checkError.message}`)
      }

      if (existing) {
        // Se existe, alternar status
        const newStatus = existing.status === 'confirmed' ? 'cancelled' : 'confirmed'
        
        const { error } = await supabase
          .from('event_participation')
          .update({ 
            status: newStatus,
            updated_at: new Date().toISOString()
          })
          .eq('id', existing.id)

        if (error) {
          throw new Error(`Erro ao atualizar participação: ${error.message}`)
        }

        return { success: true, participating: newStatus === 'confirmed' }
      } else {
        // Se não existe, criar nova participação
        const { error } = await supabase
          .from('event_participation')
          .insert({
            user_id: userId,
            event_id: eventId,
            status: 'confirmed',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })

        if (error) {
          throw new Error(`Erro ao criar participação: ${error.message}`)
        }

        return { success: true, participating: true }
      }
    } catch (error) {
      console.error('Erro ao marcar participação:', error)
      return { success: false, participating: false }
    }
  }

  /**
   * Verificar se usuário está participando de um evento
   */
  static async isUserParticipating(userId: string, eventId: string): Promise<boolean> {
    try {
      const supabase = createClient()

      const { data, error } = await supabase
        .from('event_participation')
        .select('status')
        .eq('user_id', userId)
        .eq('event_id', eventId)
        .eq('status', 'confirmed')
        .single()

      return !error && !!data
    } catch (error) {
      console.error('Erro ao verificar participação:', error)
      return false
    }
  }

  /**
   * Buscar eventos futuros do usuário
   */
  static async getUserFutureEvents(userId: string): Promise<UserEventSummary[]> {
    try {
      const supabase = createClient()
      const now = new Date().toISOString()

      // Primeiro, buscar as participações do usuário
      const { data: participations, error: participationError } = await supabase
        .from('event_participation')
        .select('event_id')
        .eq('user_id', userId)
        .eq('status', 'confirmed')

      if (participationError) {
        console.error('Erro ao buscar participações:', participationError)
        return []
      }

      if (!participations || participations.length === 0) {
        return []
      }

      // Extrair IDs dos eventos
      const eventIds = participations.map(p => p.event_id)

      // Buscar detalhes dos eventos futuros
      const { data: events, error: eventsError } = await supabase
        .from('events')
        .select(`
          id,
          title,
          start_date,
          end_date,
          local_texto,
          cidade,
          categorias!left (nome)
        `)
        .in('id', eventIds)
        .gte('start_date', now)
        .order('start_date', { ascending: true })

      if (eventsError) {
        console.error('Erro ao buscar eventos:', eventsError)
        return []
      }

      return (events || []).map((event: any) => {
        const startDate = new Date(event.start_date)
        const endDate = new Date(event.end_date)

        // Formatação no fuso de Fortaleza
        const diasSemana = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
        const diaSemanaNome = diasSemana[startDate.getDay()]
        
        return {
          id: event.id,
          title: event.title,
          start_date: event.start_date,
          end_date: event.end_date,
          local_texto: event.local_texto,
          cidade: event.cidade,
          categoria: event.categorias?.nome || 'Geral',
          dia_semana: diaSemanaNome,
          data_formatada: startDate.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit'
          }),
          horario: `${startDate.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'America/Fortaleza'
          })}–${endDate.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'America/Fortaleza'
          })}`
        }
      })
    } catch (error) {
      console.error('Erro ao buscar eventos futuros:', error)
      return []
    }
  }

  /**
   * Buscar estatísticas de eventos do usuário
   */
  static async getUserEventStats(userId: string): Promise<{ eventos_mes: number, eventos_total: number }> {
    try {
      const supabase = createClient()

      // Primeiro, buscar participações
      const { data: participations, error: participationError } = await supabase
        .from('event_participation')
        .select('event_id')
        .eq('user_id', userId)
        .in('status', ['confirmed', 'attended'])

      if (participationError) {
        console.error('Erro ao buscar participações:', participationError)
        return { eventos_mes: 0, eventos_total: 0 }
      }

      if (!participations || participations.length === 0) {
        return { eventos_mes: 0, eventos_total: 0 }
      }

      const eventIds = participations.map(p => p.event_id)

      // Calcular início e fim do mês atual
      const now = new Date()
      const currentDate = new Date(now.toLocaleString("en-US", { timeZone: 'America/Fortaleza' }))
      
      const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
      startOfMonth.setHours(0, 0, 0, 0)
      
      const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
      endOfMonth.setHours(23, 59, 59, 999)

      // Eventos do mês atual
      const { data: monthEvents, error: monthError } = await supabase
        .from('events')
        .select('id, start_date')
        .in('id', eventIds)
        .gte('start_date', startOfMonth.toISOString())
        .lte('start_date', endOfMonth.toISOString())

      if (monthError) {
        console.error('Erro ao buscar eventos do mês:', monthError)
        return { eventos_mes: 0, eventos_total: participations.length }
      }

      return {
        eventos_mes: monthEvents?.length || 0,
        eventos_total: participations.length
      }
    } catch (error) {
      console.error('Erro ao calcular estatísticas:', error)
      return { eventos_mes: 0, eventos_total: 0 }
    }
  }

  /**
   * Upload de avatar via API
   */
  static async uploadAvatar(userId: string, file: File): Promise<string | null> {
    try {
      console.log('Iniciando upload do avatar via API para usuário:', userId)

      // Validações
      if (file.size > 3 * 1024 * 1024) { // 3MB
        throw new Error('Arquivo muito grande. Máximo 3MB.')
      }

      if (!file.type.startsWith('image/')) {
        throw new Error('Arquivo deve ser uma imagem.')
      }

      // Criar FormData para envio
      const formData = new FormData()
      formData.append('file', file)
      formData.append('userId', userId)

      console.log('Enviando arquivo via API...')

      // Fazer upload via API
      const response = await fetch('/api/upload/avatar', {
        method: 'POST',
        body: formData
      })

      const result = await response.json()
      console.log('Resposta da API:', result)

      if (!response.ok) {
        throw new Error(result.error || 'Erro no upload')
      }

      if (!result.success || !result.avatarUrl) {
        throw new Error('Upload falhou')
      }

      console.log('Upload concluído com sucesso:', result.avatarUrl)
      return result.avatarUrl
    } catch (error) {
      console.error('Erro no upload do avatar:', error)
      throw error
    }
  }
}
