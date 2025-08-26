"use client"

import { useState, useEffect, createContext, useContext, ReactNode } from 'react'
import { User } from '@/lib/types/auth'
import { AuthService } from '@/lib/auth/auth-service'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
  updateUser: (updates: Partial<User>) => Promise<{ success: boolean; error?: string }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Verificar sessão ao carregar
    const session = AuthService.getSession()
    setUser(session.user)
    setIsAuthenticated(session.isAuthenticated)
    setIsLoading(false)
  }, [])

  const login = async (username: string, password: string) => {
    const result = await AuthService.login({ username, password })
    
    if (result.success && result.user) {
      setUser(result.user)
      setIsAuthenticated(true)
    }
    
    return result
  }

  const logout = async () => {
    await AuthService.logout()
    setUser(null)
    setIsAuthenticated(false)
  }

  const updateUser = async (updates: Partial<User>) => {
    if (!user) return { success: false, error: 'Usuário não encontrado' }
    
    const result = await AuthService.updateUser(user.id, updates)
    
    if (result.success && result.user) {
      setUser(result.user)
    }
    
    return result
  }

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isLoading,
      login,
      logout,
      updateUser
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider')
  }
  return context
}
