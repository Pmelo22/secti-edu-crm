export interface User {
  id: string
  username: string
  nome: string
  cargo: 'Líder do Eixo' | 'Especialista Técnico' | 'Estagiário'
  ativo: boolean
  criado_em: string
  ultimo_login?: string
  password?: string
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
