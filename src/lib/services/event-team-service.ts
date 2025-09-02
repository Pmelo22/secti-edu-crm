import { createClient } from "@/lib/supabase/client"
import { UserProfile } from "@/lib/types/auth"

/**
 * Tipos de papéis disponíveis para membros da equipe em eventos
 */
export type EventRole = 'instrutor' | 'apoio'

export interface EventTeamMember {
  id: string
  user_id: string
  event_id: string
  role?: EventRole | null // Instrutor ou Apoio
  added_at: string
  added_by?: string | null
  created_at: string
  updated_at: string
  // Dados do usuário
  user?: UserProfile
}

/**
 * Service para gerenciar equipe de eventos
 */
export class EventTeamService {
  private supabase = createClient()

  /**
   * Busca todos os membros da equipe de um evento
   */
  async getEventTeam(eventId: string): Promise<EventTeamMember[]> {
    try {
      const { data, error } = await this.supabase
        .from('event_participation')
        .select(`
          id,
          user_id,
          event_id,
          role,
          added_at,
          added_by,
          created_at,
          updated_at,
          usuarios:user_id (
            id,
            nome,
            username,
            cargo,
            area,
            cidade,
            bio,
            avatar_url,
            google_email,
            criado_em,
            ultimo_login,
            ativo
          )
        `)
        .eq('event_id', eventId)
        .order('added_at', { ascending: false })

      if (error) {
        console.error('[EventTeamService] Erro ao buscar equipe:', error)
        throw new Error('Erro ao buscar equipe do evento')
      }

      return (data || []).map((item: any) => ({
        id: item.id,
        user_id: item.user_id,
        event_id: item.event_id,
        role: item.role,
        added_at: item.added_at,
        added_by: item.added_by,
        created_at: item.created_at,
        updated_at: item.updated_at,
        user: item.usuarios ? {
          id: item.usuarios.id,
          nome: item.usuarios.nome,
          cargo: item.usuarios.cargo,
          area: item.usuarios.area || '',
          cidade: item.usuarios.cidade || '',
          bio: item.usuarios.bio || '',
          avatar_url: item.usuarios.avatar_url || '',
          google_email: item.usuarios.google_email || '',
          criado_em: item.usuarios.criado_em,
          ultimo_login: item.usuarios.ultimo_login,
          ativo: item.usuarios.ativo,
          eventos_mes: 0,
          eventos_total: 0
        } : undefined
      }))
    } catch (error) {
      console.error('[EventTeamService] Erro ao buscar equipe:', error)
      return []
    }
  }

  /**
   * Adiciona membro à equipe do evento
   */
  async addTeamMember(eventId: string, userId: string, role?: EventRole): Promise<EventTeamMember> {
    const { data, error } = await this.supabase
      .from('event_participation')
      .insert({
        event_id: eventId,
        user_id: userId,
        role: role || null,
        status: 'confirmed'
      })
      .select(`
        id,
        user_id,
        event_id,
        role,
        added_at,
        added_by,
        created_at,
        updated_at
      `)
      .single()

    if (error) {
      console.error('[EventTeamService] Erro ao adicionar membro:', error)
      throw new Error('Erro ao adicionar membro à equipe')
    }

    // Buscar dados do usuário separadamente
    const { data: userData, error: userError } = await this.supabase
      .from('usuarios')
      .select('id, nome, username, cargo, area, cidade, bio, avatar_url, google_email, criado_em, ultimo_login, ativo')
      .eq('id', userId)
      .single()

    return {
      id: data.id,
      user_id: data.user_id,
      event_id: data.event_id,
      role: data.role,
      added_at: data.added_at,
      added_by: data.added_by,
      created_at: data.created_at,
      updated_at: data.updated_at,
      user: userData ? {
        id: userData.id,
        nome: userData.nome,
        cargo: userData.cargo,
        area: userData.area || '',
        cidade: userData.cidade || '',
        bio: userData.bio || '',
        avatar_url: userData.avatar_url || '',
        google_email: userData.google_email || '',
        criado_em: userData.criado_em,
        ultimo_login: userData.ultimo_login,
        ativo: userData.ativo,
        eventos_mes: 0,
        eventos_total: 0
      } : undefined
    }
  }

  /**
   * Remove membro da equipe do evento
   */
  async removeTeamMember(participationId: string): Promise<boolean> {
    const { error } = await this.supabase
      .from('event_participation')
      .delete()
      .eq('id', participationId)

    if (error) {
      console.error('[EventTeamService] Erro ao remover membro:', error)
      throw new Error('Erro ao remover membro da equipe')
    }

    return true
  }

  /**
   * Atualiza papel do membro na equipe
   */
  async updateMemberRole(participationId: string, role: EventRole): Promise<boolean> {
    const { error } = await this.supabase
      .from('event_participation')
      .update({ role })
      .eq('id', participationId)

    if (error) {
      console.error('[EventTeamService] Erro ao atualizar papel:', error)
      throw new Error('Erro ao atualizar papel do membro')
    }

    return true
  }

  /**
   * Verifica se um usuário já está na equipe de um evento
   */
  async isUserInTeam(eventId: string, userId: string): Promise<boolean> {
    const { data, error } = await this.supabase
      .from('event_participation')
      .select('id')
      .eq('event_id', eventId)
      .eq('user_id', userId)
      .single()

    if (error && error.code !== 'PGRST116') { // PGRST116 = not found
      console.error('[EventTeamService] Erro ao verificar membro:', error)
      throw new Error('Erro ao verificar se usuário está na equipe')
    }

    return !!data
  }

  /**
   * Busca usuários disponíveis com filtro de pesquisa
   */
  async searchAvailableUsers(eventId: string, searchTerm: string): Promise<UserProfile[]> {
    if (!searchTerm || searchTerm.length < 2) {
      return []
    }

    try {
      // Primeiro busca IDs dos usuários já na equipe
      const { data: teamMembers } = await this.supabase
        .from('event_participation')
        .select('user_id')
        .eq('event_id', eventId)

      const excludeIds = teamMembers?.map(m => m.user_id) || []

      // Busca todos os usuários que correspondem ao termo de busca
      const { data: allUsers, error } = await this.supabase
        .from('usuarios')
        .select('id, nome, username, cargo, area, cidade, bio, avatar_url, google_email, criado_em, ultimo_login, ativo')
        .eq('ativo', true)
        .or(`nome.ilike.%${searchTerm}%,username.ilike.%${searchTerm}%`)
        .limit(20)

      if (error) {
        console.error('[EventTeamService] Erro ao buscar usuários:', error)
        return []
      }

      // Filtrar usuários que já estão na equipe no lado do cliente
      const availableUsers = (allUsers || []).filter(user => !excludeIds.includes(user.id))

      return availableUsers.slice(0, 10).map(user => ({
        id: user.id,
        nome: user.nome,
        cargo: user.cargo,
        area: user.area || '',
        cidade: user.cidade || '',
        bio: user.bio || '',
        avatar_url: user.avatar_url || '',
        google_email: user.google_email || '',
        criado_em: user.criado_em,
        ultimo_login: user.ultimo_login,
        ativo: user.ativo,
        eventos_mes: 0,
        eventos_total: 0
      }))
    } catch (error) {
      console.error('[EventTeamService] Erro ao buscar usuários:', error)
      return []
    }
  }

  // Métodos estáticos para compatibilidade com versão anterior
  static async getEventTeamMembers(eventId: string): Promise<EventTeamMember[]> {
    const service = new EventTeamService()
    return service.getEventTeam(eventId)
  }

  static async addTeamMember(eventId: string, userId: string, role?: string): Promise<boolean> {
    try {
      const service = new EventTeamService()
      await service.addTeamMember(eventId, userId, role as EventRole)
      return true
    } catch {
      return false
    }
  }

  static async removeTeamMember(eventId: string, userId: string): Promise<boolean> {
    try {
      const service = new EventTeamService()
      const team = await service.getEventTeam(eventId)
      const member = team.find(m => m.user_id === userId)
      if (!member) return false
      
      return await service.removeTeamMember(member.id)
    } catch {
      return false
    }
  }

  static async updateMemberRole(eventId: string, userId: string, role: string): Promise<boolean> {
    try {
      const service = new EventTeamService()
      const team = await service.getEventTeam(eventId)
      const member = team.find(m => m.user_id === userId)
      if (!member) return false
      
      return await service.updateMemberRole(member.id, role as EventRole)
    } catch {
      return false
    }
  }

  static async searchAvailableUsers(eventId: string, searchTerm: string): Promise<UserProfile[]> {
    const service = new EventTeamService()
    return service.searchAvailableUsers(eventId, searchTerm)
  }
}

// Export da instância padrão
export const eventTeamService = new EventTeamService()
