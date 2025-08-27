/**
 * Sistema de Controle de Acesso (RBAC)
 * Role-Based Access Control para diferentes níveis de usuário
 */

// Definição de roles e permissões
export enum UserRole {
  LIDER = 'Líder do Eixo',
  ESPECIALISTA = 'Especialista Técnico', 
  ESTAGIARIO = 'Estagiário'
}

export enum Permission {
  // Eventos
  CREATE_EVENT = 'create_event',
  EDIT_EVENT = 'edit_event',
  DELETE_EVENT = 'delete_event',
  VIEW_EVENT = 'view_event',
  MANAGE_EVENT_PARTICIPANTS = 'manage_event_participants',
  
  // Usuários/Equipe
  CREATE_USER = 'create_user',
  EDIT_USER = 'edit_user',
  DELETE_USER = 'delete_user',
  VIEW_USER = 'view_user',
  MANAGE_USER_ROLES = 'manage_user_roles',
  
  // Relatórios
  VIEW_REPORTS = 'view_reports',
  EXPORT_DATA = 'export_data',
  VIEW_ANALYTICS = 'view_analytics',
  
  // Sistema
  MANAGE_CATEGORIES = 'manage_categories',
  IMPORT_DATA = 'import_data',
  MANAGE_SYSTEM_SETTINGS = 'manage_system_settings',
  VIEW_AUDIT_LOGS = 'view_audit_logs',
  
  // Administração
  ADMIN_ACCESS = 'admin_access'
}

// Mapeamento de roles para permissões
const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.LIDER]: [
    // Líder tem acesso completo
    Permission.CREATE_EVENT,
    Permission.EDIT_EVENT,
    Permission.DELETE_EVENT,
    Permission.VIEW_EVENT,
    Permission.MANAGE_EVENT_PARTICIPANTS,
    Permission.CREATE_USER,
    Permission.EDIT_USER,
    Permission.DELETE_USER,
    Permission.VIEW_USER,
    Permission.MANAGE_USER_ROLES,
    Permission.VIEW_REPORTS,
    Permission.EXPORT_DATA,
    Permission.VIEW_ANALYTICS,
    Permission.MANAGE_CATEGORIES,
    Permission.IMPORT_DATA,
    Permission.MANAGE_SYSTEM_SETTINGS,
    Permission.VIEW_AUDIT_LOGS,
    Permission.ADMIN_ACCESS
  ],
  
  [UserRole.ESPECIALISTA]: [
    // Especialista pode gerenciar eventos e ver relatórios
    Permission.CREATE_EVENT,
    Permission.EDIT_EVENT,
    Permission.VIEW_EVENT,
    Permission.MANAGE_EVENT_PARTICIPANTS,
    Permission.VIEW_USER,
    Permission.VIEW_REPORTS,
    Permission.EXPORT_DATA,
    Permission.VIEW_ANALYTICS,
    Permission.MANAGE_CATEGORIES,
    Permission.IMPORT_DATA
  ],
  
  [UserRole.ESTAGIARIO]: [
    // Estagiário tem acesso limitado
    Permission.VIEW_EVENT,
    Permission.VIEW_USER,
    Permission.VIEW_REPORTS
  ]
}

interface User {
  id: number
  username: string
  nome: string
  email: string
  cargo: UserRole
  is_active?: boolean
}

class AccessControlService {
  /**
   * Verifica se usuário tem permissão específica
   */
  static hasPermission(user: User, permission: Permission): boolean {
    if (!user || !user.cargo) return false
    
    // Verificar se usuário está ativo
    if (user.is_active === false) return false
    
    const userPermissions = ROLE_PERMISSIONS[user.cargo] || []
    return userPermissions.includes(permission)
  }

  /**
   * Verifica se usuário tem qualquer uma das permissões
   */
  static hasAnyPermission(user: User, permissions: Permission[]): boolean {
    return permissions.some(permission => this.hasPermission(user, permission))
  }

  /**
   * Verifica se usuário tem todas as permissões
   */
  static hasAllPermissions(user: User, permissions: Permission[]): boolean {
    return permissions.every(permission => this.hasPermission(user, permission))
  }

  /**
   * Obtém todas as permissões do usuário
   */
  static getUserPermissions(user: User): Permission[] {
    if (!user || !user.cargo) return []
    return ROLE_PERMISSIONS[user.cargo] || []
  }

  /**
   * Verifica se usuário pode acessar recurso
   */
  static canAccessResource(user: User, resource: string, action: string): boolean {
    // Mapeamento de recursos para permissões
    const resourcePermissions: Record<string, Record<string, Permission>> = {
      events: {
        create: Permission.CREATE_EVENT,
        edit: Permission.EDIT_EVENT,
        delete: Permission.DELETE_EVENT,
        view: Permission.VIEW_EVENT,
        manage_participants: Permission.MANAGE_EVENT_PARTICIPANTS
      },
      users: {
        create: Permission.CREATE_USER,
        edit: Permission.EDIT_USER,
        delete: Permission.DELETE_USER,
        view: Permission.VIEW_USER,
        manage_roles: Permission.MANAGE_USER_ROLES
      },
      reports: {
        view: Permission.VIEW_REPORTS,
        export: Permission.EXPORT_DATA,
        analytics: Permission.VIEW_ANALYTICS
      },
      categories: {
        manage: Permission.MANAGE_CATEGORIES
      },
      system: {
        import_data: Permission.IMPORT_DATA,
        settings: Permission.MANAGE_SYSTEM_SETTINGS,
        audit: Permission.VIEW_AUDIT_LOGS,
        admin: Permission.ADMIN_ACCESS
      }
    }

    const resourceMap = resourcePermissions[resource]
    if (!resourceMap) return false

    const requiredPermission = resourceMap[action]
    if (!requiredPermission) return false

    return this.hasPermission(user, requiredPermission)
  }

  /**
   * Verifica se usuário pode editar outro usuário
   */
  static canEditUser(currentUser: User, targetUser: User): boolean {
    // Não pode editar a si mesmo através desta verificação
    if (currentUser.id === targetUser.id) return false
    
    // Apenas Líder pode editar outros usuários
    if (!this.hasPermission(currentUser, Permission.EDIT_USER)) {
      return false
    }

    // Líder pode editar qualquer um
    if (currentUser.cargo === UserRole.LIDER) {
      return true
    }

    return false
  }

  /**
   * Verifica se usuário pode deletar evento
   */
  static canDeleteEvent(user: User, eventCreatorId?: number): boolean {
    // Líder pode deletar qualquer evento
    if (user.cargo === UserRole.LIDER) {
      return this.hasPermission(user, Permission.DELETE_EVENT)
    }

    // Outros só podem deletar se têm permissão e são criadores do evento
    return this.hasPermission(user, Permission.DELETE_EVENT) && 
           eventCreatorId === user.id
  }

  /**
   * Filtra lista baseada em permissões
   */
  static filterByPermission<T extends { created_by?: number }>(
    user: User, 
    items: T[], 
    permission: Permission,
    allowOwnItems: boolean = true
  ): T[] {
    if (this.hasPermission(user, permission)) {
      return items
    }

    if (allowOwnItems) {
      return items.filter(item => item.created_by === user.id)
    }

    return []
  }

  /**
   * Middleware para verificação de permissões em APIs
   */
  static createPermissionMiddleware(requiredPermission: Permission) {
    return (user: User) => {
      if (!user) {
        throw new Error('Usuário não autenticado')
      }

      if (!this.hasPermission(user, requiredPermission)) {
        throw new Error('Acesso negado: permissão insuficiente')
      }

      return true
    }
  }

  /**
   * Cria filtros de query baseados em permissões
   */
  static getPermissionFilters(user: User, resource: string): Record<string, any> {
    const filters: Record<string, any> = {}

    // Se não tem permissão geral, filtrar apenas itens próprios
    if (resource === 'events' && !this.hasPermission(user, Permission.VIEW_EVENT)) {
      filters.created_by = user.id
    }

    if (resource === 'users' && !this.hasPermission(user, Permission.VIEW_USER)) {
      filters.id = user.id // Só pode ver a si mesmo
    }

    return filters
  }

  /**
   * Valida operação baseada em contexto
   */
  static validateOperation(
    user: User, 
    operation: string, 
    resource: any,
    context?: Record<string, any>
  ): { allowed: boolean; reason?: string } {
    
    switch (operation) {
      case 'delete_event':
        if (!this.canDeleteEvent(user, resource.created_by)) {
          return {
            allowed: false,
            reason: 'Você só pode deletar eventos que criou ou não tem permissão de deleção'
          }
        }
        break

      case 'edit_user':
        if (!this.canEditUser(user, resource)) {
          return {
            allowed: false,
            reason: 'Você não tem permissão para editar este usuário'
          }
        }
        break

      case 'view_sensitive_data':
        if (user.cargo === UserRole.ESTAGIARIO) {
          return {
            allowed: false,
            reason: 'Estagiários não podem acessar dados sensíveis'
          }
        }
        break

      default:
        return { allowed: true }
    }

    return { allowed: true }
  }

  /**
   * Obtém nível de acesso do usuário
   */
  static getAccessLevel(user: User): 'admin' | 'manager' | 'user' | 'limited' {
    if (!user || !user.cargo) return 'limited'

    switch (user.cargo) {
      case UserRole.LIDER:
        return 'admin'
      case UserRole.ESPECIALISTA:
        return 'manager'
      case UserRole.ESTAGIARIO:
        return 'user'
      default:
        return 'limited'
    }
  }

  /**
   * Obtém menu de navegação baseado em permissões
   */
  static getNavigationMenu(user: User): Array<{
    label: string
    path: string
    icon: string
    permission?: Permission
  }> {
    const menuItems = [
      { label: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
      { label: 'Eventos', path: '/eventos', icon: 'calendar', permission: Permission.VIEW_EVENT },
      { label: 'Calendário', path: '/calendario', icon: 'calendar-month', permission: Permission.VIEW_EVENT },
      { label: 'Equipe', path: '/equipe', icon: 'users', permission: Permission.VIEW_USER },
      { label: 'Relatórios', path: '/relatorios', icon: 'chart', permission: Permission.VIEW_REPORTS }
    ]

    return menuItems.filter(item => 
      !item.permission || this.hasPermission(user, item.permission)
    )
  }
}

export { AccessControlService, type User }
