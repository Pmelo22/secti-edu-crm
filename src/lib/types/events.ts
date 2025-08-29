// Interfaces TypeScript para o sistema de eventos educacionais
// Baseado na estrutura expandida do banco de dados

// Interface expandida do evento (mantendo compatibilidade)
export interface Event {
  id: string
  title: string
  titulo?: string // Alias para title (compatibilidade)
  nome_popular?: string | null
  subtitulo?: string | null
  description: string | null
  descricao?: string | null // Alias para description (compatibilidade)
  event_type: string
  type?: string // Alias para event_type (compatibilidade)
  start_date: string // ISO string
  data_inicio?: string // Alias para start_date (compatibilidade)
  end_date: string   // ISO string
  data_fim?: string // Alias para end_date (compatibilidade)
  hora_inicio?: string | null
  hora_fim?: string | null
  turno?: 'MANHÃ' | 'TARDE' | 'NOITE' | null
  cidade?: string | null
  estado?: string | null
  endereco?: string | null
  local?: string | null
  local_texto: string | null // Campo principal para localização
  location?: string | null   // Campo adicional para compatibilidade
  contato_local?: string | null
  link_local?: string | null
  acessibilidade?: string | null
  estacionamento?: string | null
  is_online: boolean
  online_link: string | null
  max_participants: number | null
  capacidade?: number | null // Alias para max_participants
  current_participants: number
  publico_alvo?: string | null
  price: number
  status: 'draft' | 'published' | 'cancelled' | 'completed' | 'PENDENTE' | 'CONFIRMADO' | 'ADIADO' | 'CANCELADO' | 'CONCLUIDO'
  instructor_name: string | null
  instructor_email: string | null
  certificate_available: boolean
  notas?: string | null
  objetivos?: string | null
  observacoes?: string | null
  categoria?: string | null // Nome da categoria
  
  // Links adicionais
  link_inscricao?: string | null
  link_transmissao?: string | null
  link_material?: string | null
  
  created_at: string
  updated_at?: string
  
  // Coordenadas geográficas (do banco de dados)
  latitude?: number | null
  longitude?: number | null
  
  // Integração Google Drive
  drive_folder_id?: string | null
  drive_folder_url?: string | null
  
  // Reunião associada
  meeting_id?: string | null
  meeting_url?: string | null
  meeting_title?: string | null
  
  // Relacionamentos
  category?: {
    id: string
    nome: string
    cor: string
    icone?: string
  } | null
  
  // Equipe responsável
  event_equipe?: EventEquipe[]
  
  // Participantes (apenas contagem por padrão)
  participantes_count?: number
}

// Interface para membros da equipe
export interface Equipe {
  id: string
  nome: string
  funcao?: string | null
  email?: string | null
  telefone?: string | null
  avatar_url?: string | null
  ativo: boolean
  created_at: string
  updated_at?: string
}

// Interface para relacionamento evento-equipe
export interface EventEquipe {
  event_id: string
  equipe_id: string
  papel?: string | null // Responsável, Instrutor, Apoio, etc.
  created_at: string
  
  // Dados da equipe (quando incluído na consulta)
  equipe?: Equipe
}

// Interface para reuniões/meetings
export interface Meeting {
  id: string
  title: string
  description?: string | null
  start_date: string // ISO string
  end_date: string   // ISO string
  meeting_url?: string | null // Google Meet, Zoom, etc.
  location?: string | null
  participants?: string[] // Array de IDs de usuários
  created_by: string
  created_at: string
  updated_at?: string
}

// Interface para relacionamento evento-reunião
export interface EventMeeting {
  event_id: string
  meeting_id: string
  created_at: string
  
  // Dados da reunião (quando incluído na consulta)
  meeting?: Meeting
}

// Interface para participantes (com CPF)
export interface Participante {
  id: string
  nome: string
  cpf: string // Sempre retornado mascarado por padrão
  email?: string | null
  telefone?: string | null
  nascimento?: string | null // ISO date string
  escola?: string | null
  observacoes?: string | null
  created_at: string
  updated_at?: string
}

// Interface para participantes com CPF revelado (auditado)
export interface ParticipanteCompleto extends Participante {
  cpf_raw: string // CPF sem máscara (apenas dígitos)
}

// Interface para relacionamento evento-participante
export interface EventParticipante {
  event_id: string
  participante_id: string
  presenca: boolean
  checkin_at?: string | null // ISO string
  checkout_at?: string | null // ISO string
  observacoes?: string | null
  created_at: string
  
  // Dados do participante (quando incluído na consulta)
  participante?: Participante
}

// Interface para auditoria
export interface AuditLog {
  id: string
  entidade: string // events, participantes, equipe, etc.
  entidade_id: string
  acao: string // CREATE, UPDATE, DELETE, SHOW_CPF, EXPORT, MOVE_EVENT, etc.
  antes?: Record<string, any> | null
  depois?: Record<string, any> | null
  autor?: string | null // IP, session, identificador
  user_agent?: string | null
  ip_address?: string | null
  created_at: string
}

// Interface para estatísticas expandidas
export interface EventStats {
  total_events: number
  published_events: number
  confirmed_events: number
  pending_events: number
  total_participants: number
  upcoming_events: number
  events_by_status: {
    [key: string]: number
  }
  events_by_city: {
    [key: string]: number
  }
  events_by_turno: {
    MANHA: number
    TARDE: number
    NOITE: number
  }
}

// Interface para filtros de busca expandida
export interface SearchFilters {
  search?: string
  category?: string
  event_type?: string
  status?: string
  turno?: 'MANHÃ' | 'TARDE' | 'NOITE'
  cidade?: string
  responsavel?: string // ID da equipe
  date_from?: string
  date_to?: string
  price_min?: number
  price_max?: number
  is_online?: boolean
  has_certificate?: boolean
  has_participants?: boolean
}

// Interface para formulário de evento
export interface EventFormData {
  title: string
  nome_popular?: string
  description?: string
  event_type: string
  category_id?: string
  start_date: string
  end_date: string
  turno: 'MANHÃ' | 'TARDE' | 'NOITE'
  cidade: string
  location?: string
  local_texto: string
  is_online: boolean
  online_link?: string
  max_participants?: number
  price: number
  status: 'PENDENTE' | 'CONFIRMADO' | 'ADIADO' | 'CANCELADO' | 'CONCLUIDO'
  instructor_name?: string
  instructor_email?: string
  certificate_available: boolean
  notas?: string
  
  // IDs da equipe responsável
  equipe_ids: string[]
  papeis: { [equipe_id: string]: string } // Papel de cada membro
}

// Interface para formulário de participante
export interface ParticipanteFormData {
  nome: string
  cpf: string // Será validado e sanitizado
  email?: string
  telefone?: string
  nascimento?: string
  escola?: string
  observacoes?: string
}

// Interface para resposta da API
export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
  success: boolean
}

// Interface para paginação
export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  total_pages: number
}

// Interface para opções de exportação
export interface ExportOptions {
  format: 'csv' | 'pdf'
  filters?: SearchFilters
  include_participants?: boolean
  include_cpf?: boolean // Só para usuários autorizados
  date_range?: {
    start: string
    end: string
  }
}

// Interface para dados do calendário
export interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  resource: Event // Dados completos do evento
  color?: string // Baseado no status
}

// Interface para configurações do sistema
export interface SystemConfig {
  cpf_visibility_roles: string[]
  export_permissions: string[]
  max_participants_default: number
  default_event_duration_hours: number
  cities: string[]
  turnos: Array<{ value: string; label: string }>
  status_colors: { [key: string]: string }
}

// Tipos auxiliares
export type EventStatus = Event['status']
export type Turno = 'MANHÃ' | 'TARDE' | 'NOITE'
export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'SHOW_CPF' | 'EXPORT' | 'MOVE_EVENT' | 'BULK_UPDATE'

// Interface para validação de CPF
export interface CpfValidation {
  valid: boolean
  formatted: string // Com pontos e hífen
  digits_only: string // Apenas números
  error?: string
}
