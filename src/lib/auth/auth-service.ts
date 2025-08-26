import { User, LoginCredentials, AuthSession } from '@/lib/types/auth'

export class AuthService {
  private static readonly SESSION_KEY = 'auth_session'

  static async login(credentials: LoginCredentials): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      })

      const data = await response.json()

      if (!response.ok) {
        return { success: false, error: data.error || 'Erro no login' }
      }

      if (data.success && data.user) {
        // Salvar na sessão local
        const session: AuthSession = {
          user: data.user,
          expiresAt: Date.now() + (24 * 60 * 60 * 1000), // 24 horas
          isAuthenticated: true
        }
        
        if (typeof window !== 'undefined') {
          localStorage.setItem(this.SESSION_KEY, JSON.stringify(session))
        }
        
        return { success: true, user: data.user }
      }

      return { success: false, error: 'Resposta inválida do servidor' }
    } catch (error) {
      console.error('Erro no login:', error)
      return { success: false, error: 'Erro de conexão' }
    }
  }

  static async logout(): Promise<void> {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.SESSION_KEY)
    }
  }

  static getSession(): { user: User | null; isAuthenticated: boolean } {
    if (typeof window === 'undefined') {
      return { user: null, isAuthenticated: false }
    }

    try {
      const sessionData = localStorage.getItem(this.SESSION_KEY)
      if (!sessionData) {
        return { user: null, isAuthenticated: false }
      }

      const session: AuthSession = JSON.parse(sessionData)
      
      // Verificar se a sessão expirou
      if (Date.now() > session.expiresAt) {
        localStorage.removeItem(this.SESSION_KEY)
        return { user: null, isAuthenticated: false }
      }

      return {
        user: session.user,
        isAuthenticated: session.isAuthenticated
      }
    } catch (error) {
      console.error('Erro ao recuperar sessão:', error)
      localStorage.removeItem(this.SESSION_KEY)
      return { user: null, isAuthenticated: false }
    }
  }

  static async getAllUsers(): Promise<User[]> {
    try {
      const response = await fetch('/api/auth/users')
      const data = await response.json()

      if (data.success) {
        return data.users
      }

      console.error('Erro ao buscar usuários:', data.error)
      return []
    } catch (error) {
      console.error('Erro ao buscar usuários:', error)
      return []
    }
  }

  static async getUserById(id: string): Promise<User | null> {
    try {
      const response = await fetch(`/api/auth/users/${id}`)
      const data = await response.json()

      if (data.success) {
        return data.user
      }

      return null
    } catch (error) {
      console.error('Erro ao buscar usuário:', error)
      return null
    }
  }

  static async createUser(userData: Omit<User, 'id' | 'criado_em' | 'ultimo_login'>): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      const response = await fetch('/api/auth/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      })

      const data = await response.json()

      if (data.success) {
        return { success: true, user: data.user }
      }

      return { success: false, error: data.error }
    } catch (error) {
      console.error('Erro ao criar usuário:', error)
      return { success: false, error: 'Erro de conexão' }
    }
  }

  static async updateUser(id: string, updates: Partial<User>): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      const response = await fetch(`/api/auth/users/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      })

      const data = await response.json()

      if (data.success) {
        // Atualizar sessão local se for o usuário atual
        const currentSession = this.getSession()
        if (currentSession.user?.id === id) {
          const updatedSession: AuthSession = {
            user: data.user,
            expiresAt: Date.now() + (24 * 60 * 60 * 1000),
            isAuthenticated: true
          }
          
          if (typeof window !== 'undefined') {
            localStorage.setItem(this.SESSION_KEY, JSON.stringify(updatedSession))
          }
        }

        return { success: true, user: data.user }
      }

      return { success: false, error: data.error }
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error)
      return { success: false, error: 'Erro de conexão' }
    }
  }

  static async deleteUser(id: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`/api/auth/users/${id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (data.success) {
        return { success: true }
      }

      return { success: false, error: data.error }
    } catch (error) {
      console.error('Erro ao excluir usuário:', error)
      return { success: false, error: 'Erro de conexão' }
    }
  }
}
