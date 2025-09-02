import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { User } from '@/lib/types/auth'

export class ServerAuthService {
  /**
   * Obter usuário atual do lado servidor
   * Busca pelo ID do usuário enviado no header X-User-ID
   */
  static async getCurrentUser(request?: NextRequest): Promise<User | null> {
    try {
      const supabase = await createClient()
      
      // Tentar obter ID do usuário do header
      let userId: string | null = null
      
      if (request) {
        userId = request.headers.get('X-User-ID')
      }
      
      // Se não encontrou userId, retornar null
      if (!userId) {
        console.log('❌ ID do usuário não fornecido no header X-User-ID')
        return null
      }
      
      console.log(`🔍 Buscando usuário com ID: ${userId}`)

      const { data: users, error } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', userId)
        .eq('ativo', true)
        .single()

      if (error || !users) {
        console.log('❌ Usuário não encontrado ou erro:', error)
        return null
      }

      console.log(`✅ Usuário encontrado: ${users.nome} (${users.username})`)

      return {
        id: users.id,
        nome: users.nome,
        username: users.username,
        cargo: users.cargo,
        email: users.google_email || '', // Usar google_email como email principal
        ativo: users.ativo,
        criado_em: users.criado_em,
        ultimo_login: users.ultimo_login,
        area: users.area,
        cidade: users.cidade,
        bio: users.bio,
        avatar_url: users.avatar_url,
        google_email: users.google_email,
        telefone: users.telefone,
        // Novos campos para Google Calendar
        google_access_token: users.google_access_token,
        google_refresh_token: users.google_refresh_token,
        google_token_expiry: users.google_token_expiry,
        google_calendar_authorized: users.google_calendar_authorized
      }
    } catch (error) {
      console.error('❌ Erro ao obter usuário atual:', error)
      return null
    }
  }

  /**
   * Atualizar tokens do Google Calendar para um usuário
   */
  static async updateGoogleCalendarTokens(
    userId: string, 
    tokens: {
      access_token: string
      refresh_token?: string
      expiry_date?: number
      scope?: string
    }
  ): Promise<boolean> {
    try {
      const supabase = await createClient()
      
      const updateData: any = {
        google_access_token: tokens.access_token,
        google_calendar_authorized: true
      }

      if (tokens.refresh_token) {
        updateData.google_refresh_token = tokens.refresh_token
      }

      if (tokens.expiry_date) {
        updateData.google_token_expiry = new Date(tokens.expiry_date).toISOString()
      }

      const { error } = await supabase
        .from('usuarios')
        .update(updateData)
        .eq('id', userId)

      if (error) {
        console.error('Erro ao atualizar tokens Google Calendar:', error)
        return false
      }

      console.log(`✅ Tokens Google Calendar atualizados para usuário ${userId}`)
      return true
    } catch (error) {
      console.error('Erro ao atualizar tokens:', error)
      return false
    }
  }

  /**
   * Obter usuário com tokens válidos do Google Calendar
   */
  static async getUserWithValidTokens(userId: string): Promise<User | null> {
    try {
      const supabase = await createClient()
      
      const { data: user, error } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', userId)
        .eq('google_calendar_authorized', true)
        .single()

      if (error || !user) {
        return null
      }

      // Verificar se o token ainda é válido
      if (user.google_token_expiry) {
        const expiryTime = new Date(user.google_token_expiry).getTime()
        const now = Date.now()
        
        if (now >= expiryTime) {
          console.log('Token Google Calendar expirado para usuário:', userId)
          return null
        }
      }

      return {
        id: user.id,
        nome: user.nome,
        username: user.username,
        cargo: user.cargo,
        email: user.google_email || '',
        ativo: user.ativo,
        criado_em: user.criado_em,
        ultimo_login: user.ultimo_login,
        area: user.area,
        cidade: user.cidade,
        bio: user.bio,
        avatar_url: user.avatar_url,
        google_email: user.google_email,
        telefone: user.telefone,
        google_access_token: user.google_access_token,
        google_refresh_token: user.google_refresh_token,
        google_token_expiry: user.google_token_expiry,
        google_calendar_authorized: user.google_calendar_authorized
      }
    } catch (error) {
      console.error('Erro ao buscar usuário com tokens válidos:', error)
      return null
    }
  }
}
