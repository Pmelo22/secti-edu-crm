import { toast } from 'sonner'

export type NotificationType = 'success' | 'error' | 'warning' | 'info' | 'loading'

export interface NotificationOptions {
  duration?: number
  dismissible?: boolean
  action?: {
    label: string
    onClick: () => void
  }
  position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
}

export class NotificationService {
  private static getEmoji(type: NotificationType) {
    switch (type) {
      case 'success':
        return '✅'
      case 'error':
        return '❌'
      case 'warning':
        return '⚠️'
      case 'info':
        return 'ℹ️'
      case 'loading':
        return '⏳'
      default:
        return 'ℹ️'
    }
  }

  static show(
    type: NotificationType,
    message: string,
    description?: string,
    options?: NotificationOptions
  ) {
    const defaultDuration = type === 'loading' ? Infinity : 4000
    const duration = options?.duration ?? defaultDuration
    const emoji = this.getEmoji(type)

    const toastOptions = {
      duration,
      dismissible: options?.dismissible ?? true,
      action: options?.action ? {
        label: options.action.label,
        onClick: options.action.onClick
      } : undefined,
    }

    const messageWithEmoji = `${emoji} ${message}`

    switch (type) {
      case 'success':
        return toast.success(messageWithEmoji, {
          description,
          ...toastOptions
        })
      case 'error':
        return toast.error(messageWithEmoji, {
          description,
          ...toastOptions
        })
      case 'warning':
        return toast.warning(messageWithEmoji, {
          description,
          ...toastOptions
        })
      case 'info':
        return toast.info(messageWithEmoji, {
          description,
          ...toastOptions
        })
      case 'loading':
        return toast.loading(messageWithEmoji, {
          description,
          ...toastOptions
        })
      default:
        return toast(messageWithEmoji, {
          description,
          ...toastOptions
        })
    }
  }

  // Métodos de conveniência
  static success(message: string, description?: string, options?: NotificationOptions) {
    return this.show('success', message, description, options)
  }

  static error(message: string, description?: string, options?: NotificationOptions) {
    return this.show('error', message, description, options)
  }

  static warning(message: string, description?: string, options?: NotificationOptions) {
    return this.show('warning', message, description, options)
  }

  static info(message: string, description?: string, options?: NotificationOptions) {
    return this.show('info', message, description, options)
  }

  static loading(message: string, description?: string, options?: NotificationOptions) {
    return this.show('loading', message, description, options)
  }

  // Método para dispensar uma notificação específica
  static dismiss(toastId: string | number) {
    toast.dismiss(toastId)
  }

  // Método para dispensar todas as notificações
  static dismissAll() {
    toast.dismiss()
  }

  // Notificações específicas do sistema
  static auth = {
    loginSuccess: (userName?: string) => 
      this.success(
        'Login realizado com sucesso!', 
        userName ? `Bem-vindo, ${userName}!` : 'Bem-vindo ao sistema!'
      ),
    
    loginError: (error?: string) => 
      this.error(
        'Erro no login', 
        error || 'Credenciais inválidas. Verifique seu usuário e senha.'
      ),
    
    logoutSuccess: () => 
      this.success('Logout realizado', 'Você foi desconectado com sucesso.'),
    
    sessionExpired: () => 
      this.warning(
        'Sessão expirada', 
        'Sua sessão expirou. Faça login novamente.'
      ),
    
    unauthorized: () => 
      this.error(
        'Acesso negado', 
        'Você não tem permissão para acessar esta página.'
      )
  }

  static events = {
    created: (eventName: string) => 
      this.success(
        'Evento criado com sucesso!', 
        `O evento "${eventName}" foi criado.`
      ),
    
    updated: (eventName: string) => 
      this.success(
        'Evento atualizado!', 
        `O evento "${eventName}" foi atualizado com sucesso.`
      ),
    
    deleted: (eventName: string) => 
      this.success(
        'Evento excluído!', 
        `O evento "${eventName}" foi excluído.`
      ),
    
    error: (operation: string, error?: string) => 
      this.error(
        `Erro ao ${operation} evento`, 
        error || 'Ocorreu um erro inesperado. Tente novamente.'
      ),
    
    validationError: (message: string) => 
      this.warning(
        'Dados inválidos', 
        message
      ),
    
    importSuccess: (count: number) => 
      this.success(
        'Importação concluída!', 
        `${count} evento(s) foram importados com sucesso.`
      ),
    
    importError: (error?: string) => 
      this.error(
        'Erro na importação', 
        error || 'Falha ao importar eventos. Verifique o arquivo.'
      )
  }

  static data = {
    loadError: (resource: string) => 
      this.error(
        'Erro ao carregar dados', 
        `Não foi possível carregar ${resource}. Tente novamente.`
      ),
    
    saveSuccess: (resource: string) => 
      this.success(
        'Dados salvos!', 
        `${resource} foi salvo com sucesso.`
      ),
    
    saveError: (resource: string, error?: string) => 
      this.error(
        'Erro ao salvar', 
        error || `Não foi possível salvar ${resource}. Tente novamente.`
      ),
    
    deleteSuccess: (resource: string) => 
      this.success(
        'Excluído com sucesso!', 
        `${resource} foi excluído.`
      ),
    
    deleteError: (resource: string, error?: string) => 
      this.error(
        'Erro ao excluir', 
        error || `Não foi possível excluir ${resource}. Tente novamente.`
      )
  }

  static network = {
    offline: () => 
      this.warning(
        'Sem conexão', 
        'Você está offline. Algumas funcionalidades podem não funcionar.'
      ),
    
    online: () => 
      this.success(
        'Conexão restaurada', 
        'Você está online novamente.'
      ),
    
    slowConnection: () => 
      this.info(
        'Conexão lenta', 
        'A conexão está lenta. Aguarde um momento.'
      ),
    
    timeout: () => 
      this.error(
        'Tempo limite excedido', 
        'A operação demorou muito para responder. Tente novamente.'
      )
  }

  static form = {
    validationError: (field: string, message: string) => 
      this.warning(
        `Erro no campo ${field}`, 
        message
      ),
    
    requiredFields: () => 
      this.warning(
        'Campos obrigatórios', 
        'Por favor, preencha todos os campos obrigatórios.'
      ),
    
    submitSuccess: (formName: string) => 
      this.success(
        'Formulário enviado!', 
        `${formName} foi enviado com sucesso.`
      ),
    
    submitError: (formName: string, error?: string) => 
      this.error(
        'Erro no envio', 
        error || `Erro ao enviar ${formName}. Tente novamente.`
      )
  }
}
