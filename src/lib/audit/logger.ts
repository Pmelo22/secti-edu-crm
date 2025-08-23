import { createClient } from "@/lib/supabase/server"
import { AuditLog, AuditAction } from "@/lib/types/events"

// Interface para dados de auditoria
interface AuditData {
  entidade: string
  entidade_id: string
  acao: AuditAction
  antes?: Record<string, any> | null
  depois?: Record<string, any> | null
  autor?: string
  user_agent?: string
  ip_address?: string
}

// Função para registrar ação de auditoria
export async function logAuditAction(data: AuditData): Promise<boolean> {
  try {
    const supabase = await createClient()
    
    const auditEntry: Partial<AuditLog> = {
      entidade: data.entidade,
      entidade_id: data.entidade_id,
      acao: data.acao,
      antes: data.antes || null,
      depois: data.depois || null,
      autor: data.autor || 'anonymous',
      user_agent: data.user_agent || null,
      ip_address: data.ip_address || null
    }

    const { error } = await supabase
      .from('audit_log')
      .insert(auditEntry)

    if (error) {
      console.error('Erro ao registrar auditoria:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('Erro ao registrar auditoria:', error)
    return false
  }
}

// Função para registrar visualização de CPF
export async function logCPFReveal(
  participanteId: string,
  motivo: string,
  autor: string,
  userAgent?: string,
  ipAddress?: string
): Promise<boolean> {
  return await logAuditAction({
    entidade: 'participantes',
    entidade_id: participanteId,
    acao: 'SHOW_CPF',
    depois: { 
      cpf_revealed: true, 
      motivo,
      timestamp: new Date().toISOString()
    },
    autor,
    user_agent: userAgent,
    ip_address: ipAddress
  })
}

// Função para registrar exportação
export async function logExport(
  tipo: 'events' | 'participants',
  filtros: Record<string, any>,
  formato: 'csv' | 'pdf',
  autor: string,
  userAgent?: string,
  ipAddress?: string
): Promise<boolean> {
  return await logAuditAction({
    entidade: 'exports',
    entidade_id: `${tipo}_${Date.now()}`,
    acao: 'EXPORT',
    depois: {
      tipo,
      formato,
      filtros,
      timestamp: new Date().toISOString()
    },
    autor,
    user_agent: userAgent,
    ip_address: ipAddress
  })
}

// Função para registrar movimentação de evento no calendário
export async function logEventMove(
  eventId: string,
  dadosAnteriores: { start_date: string; end_date: string },
  dadosNovos: { start_date: string; end_date: string },
  autor: string,
  userAgent?: string,
  ipAddress?: string
): Promise<boolean> {
  return await logAuditAction({
    entidade: 'events',
    entidade_id: eventId,
    acao: 'MOVE_EVENT',
    antes: dadosAnteriores,
    depois: dadosNovos,
    autor,
    user_agent: userAgent,
    ip_address: ipAddress
  })
}

// Função para registrar criação de evento
export async function logEventCreate(
  eventId: string,
  dadosEvento: Record<string, any>,
  autor: string,
  userAgent?: string,
  ipAddress?: string
): Promise<boolean> {
  return await logAuditAction({
    entidade: 'events',
    entidade_id: eventId,
    acao: 'CREATE',
    depois: dadosEvento,
    autor,
    user_agent: userAgent,
    ip_address: ipAddress
  })
}

// Função para registrar atualização de evento
export async function logEventUpdate(
  eventId: string,
  dadosAnteriores: Record<string, any>,
  dadosNovos: Record<string, any>,
  autor: string,
  userAgent?: string,
  ipAddress?: string
): Promise<boolean> {
  return await logAuditAction({
    entidade: 'events',
    entidade_id: eventId,
    acao: 'UPDATE',
    antes: dadosAnteriores,
    depois: dadosNovos,
    autor,
    user_agent: userAgent,
    ip_address: ipAddress
  })
}

// Função para registrar exclusão de evento
export async function logEventDelete(
  eventId: string,
  dadosEvento: Record<string, any>,
  autor: string,
  userAgent?: string,
  ipAddress?: string
): Promise<boolean> {
  return await logAuditAction({
    entidade: 'events',
    entidade_id: eventId,
    acao: 'DELETE',
    antes: dadosEvento,
    autor,
    user_agent: userAgent,
    ip_address: ipAddress
  })
}

// Função para registrar criação de participante
export async function logParticipanteCreate(
  participanteId: string,
  dadosParticipante: Record<string, any>,
  autor: string,
  userAgent?: string,
  ipAddress?: string
): Promise<boolean> {
  // Remove CPF dos dados logados por segurança
  const dadosLimpos = { ...dadosParticipante }
  delete dadosLimpos.cpf
  
  return await logAuditAction({
    entidade: 'participantes',
    entidade_id: participanteId,
    acao: 'CREATE',
    depois: dadosLimpos,
    autor,
    user_agent: userAgent,
    ip_address: ipAddress
  })
}

// Função para registrar atualização de participante
export async function logParticipanteUpdate(
  participanteId: string,
  dadosAnteriores: Record<string, any>,
  dadosNovos: Record<string, any>,
  autor: string,
  userAgent?: string,
  ipAddress?: string
): Promise<boolean> {
  // Remove CPF dos dados logados por segurança
  const dadosAnterioresLimpos = { ...dadosAnteriores }
  const dadosNovosLimpos = { ...dadosNovos }
  delete dadosAnterioresLimpos.cpf
  delete dadosNovosLimpos.cpf
  
  return await logAuditAction({
    entidade: 'participantes',
    entidade_id: participanteId,
    acao: 'UPDATE',
    antes: dadosAnterioresLimpos,
    depois: dadosNovosLimpos,
    autor,
    user_agent: userAgent,
    ip_address: ipAddress
  })
}

// Função para registrar check-in/check-out
export async function logParticipanteCheckin(
  eventId: string,
  participanteId: string,
  tipo: 'checkin' | 'checkout',
  timestamp: string,
  autor: string,
  userAgent?: string,
  ipAddress?: string
): Promise<boolean> {
  return await logAuditAction({
    entidade: 'event_participante',
    entidade_id: `${eventId}_${participanteId}`,
    acao: tipo === 'checkin' ? 'UPDATE' : 'UPDATE',
    depois: {
      [`${tipo}_at`]: timestamp,
      presenca: tipo === 'checkin' ? true : undefined
    },
    autor,
    user_agent: userAgent,
    ip_address: ipAddress
  })
}

// Função para obter logs de auditoria filtrados
export async function getAuditLogs(filters: {
  entidade?: string
  entidade_id?: string
  acao?: string
  autor?: string
  date_from?: string
  date_to?: string
  limit?: number
  offset?: number
}): Promise<AuditLog[]> {
  try {
    const supabase = await createClient()
    
    let query = supabase
      .from('audit_log')
      .select('*')
      .order('created_at', { ascending: false })

    if (filters.entidade) {
      query = query.eq('entidade', filters.entidade)
    }
    
    if (filters.entidade_id) {
      query = query.eq('entidade_id', filters.entidade_id)
    }
    
    if (filters.acao) {
      query = query.eq('acao', filters.acao)
    }
    
    if (filters.autor) {
      query = query.ilike('autor', `%${filters.autor}%`)
    }
    
    if (filters.date_from) {
      query = query.gte('created_at', filters.date_from)
    }
    
    if (filters.date_to) {
      query = query.lte('created_at', filters.date_to)
    }
    
    if (filters.limit) {
      query = query.limit(filters.limit)
    }
    
    if (filters.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit || 50) - 1)
    }

    const { data, error } = await query

    if (error) {
      console.error('Erro ao buscar logs de auditoria:', error)
      return []
    }

    return data || []
  } catch (error) {
    console.error('Erro ao buscar logs de auditoria:', error)
    return []
  }
}

// Função para obter estatísticas de auditoria
export async function getAuditStats(dateFrom?: string, dateTo?: string): Promise<{
  total_actions: number
  actions_by_type: Record<string, number>
  entities_modified: Record<string, number>
  top_authors: Array<{ autor: string; count: number }>
}> {
  try {
    const supabase = await createClient()
    
    let query = supabase
      .from('audit_log')
      .select('acao, entidade, autor')

    if (dateFrom) {
      query = query.gte('created_at', dateFrom)
    }
    
    if (dateTo) {
      query = query.lte('created_at', dateTo)
    }

    const { data, error } = await query

    if (error || !data) {
      return {
        total_actions: 0,
        actions_by_type: {},
        entities_modified: {},
        top_authors: []
      }
    }

    const stats = {
      total_actions: data.length,
      actions_by_type: {} as Record<string, number>,
      entities_modified: {} as Record<string, number>,
      top_authors: [] as Array<{ autor: string; count: number }>
    }

    // Contar ações por tipo
    data.forEach((log: any) => {
      stats.actions_by_type[log.acao] = (stats.actions_by_type[log.acao] || 0) + 1
      stats.entities_modified[log.entidade] = (stats.entities_modified[log.entidade] || 0) + 1
    })

    // Contar por autor
    const authorCounts: Record<string, number> = {}
    data.forEach((log: any) => {
      if (log.autor) {
        authorCounts[log.autor] = (authorCounts[log.autor] || 0) + 1
      }
    })

    // Top 10 autores
    stats.top_authors = Object.entries(authorCounts)
      .map(([autor, count]) => ({ autor, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)

    return stats
  } catch (error) {
    console.error('Erro ao obter estatísticas de auditoria:', error)
    return {
      total_actions: 0,
      actions_by_type: {},
      entities_modified: {},
      top_authors: []
    }
  }
}

// Função utilitária para extrair IP do request
export function getClientIP(request: Request): string {
  const xForwardedFor = request.headers.get('x-forwarded-for')
  const xRealIP = request.headers.get('x-real-ip')
  const remoteAddr = request.headers.get('remote-addr')
  
  if (xForwardedFor) {
    return xForwardedFor.split(',')[0].trim()
  }
  
  return xRealIP || remoteAddr || 'unknown'
}

// Função utilitária para extrair User-Agent
export function getUserAgent(request: Request): string {
  return request.headers.get('user-agent') || 'unknown'
}
