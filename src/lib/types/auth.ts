export interface User {
  id: string
  username: string
  nome: string
  cargo: 'Líder do Eixo' | 'Especialista Técnico' | 'Estagiário'
  ativo: boolean
  criado_em: string
  ultimo_login?: string
  password?: string
  // Novos campos para perfil completo
  email?: string // Email de login (privado)
  google_email?: string // Email Google para integrações (público no perfil)
  telefone?: string
  cidade?: string
  bio?: string
  avatar_url?: string
  area?: string // Área de especialização
  // Campos para autenticação Google Calendar
  google_access_token?: string
  google_refresh_token?: string
  google_token_expiry?: string
  google_calendar_authorized?: boolean
}

export interface UserProfile {
  id: string
  nome: string
  cargo: string
  area?: string
  cidade?: string
  bio?: string
  avatar_url?: string
  google_email?: string
  criado_em: string
  ultimo_login?: string
  ativo: boolean
  // Estatísticas de eventos
  eventos_mes: number
  eventos_total: number
}

export interface EventParticipation {
  id: string
  user_id: string
  event_id: string
  status: 'confirmed' | 'attended' | 'cancelled'
  created_at: string
  updated_at: string
}

export interface UserEventSummary {
  id: string
  title: string
  start_date: string
  end_date: string
  local_texto: string
  cidade: string
  categoria: string
  dia_semana: string
  data_formatada: string
  horario: string
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface AuthSession {
  user: User | null
  isAuthenticated: boolean
  expiresAt: number
}
