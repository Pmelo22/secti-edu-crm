/**
 * Gerenciador Seguro de Configurações
 * Centraliza e valida variáveis de ambiente
 */

class ConfigService {
  private static instance: ConfigService
  private config: Record<string, string | undefined>

  private constructor() {
    this.config = process.env
    this.validateCriticalConfig()
  }

  public static getInstance(): ConfigService {
    if (!ConfigService.instance) {
      ConfigService.instance = new ConfigService()
    }
    return ConfigService.instance
  }

  /**
   * Valida configurações críticas no startup
   */
  private validateCriticalConfig(): void {
    const requiredVars = [
      'NEXT_PUBLIC_SUPABASE_URL',
      'SUPABASE_SERVICE_ROLE_KEY'
    ]

    const missingVars = requiredVars.filter(varName => !this.config[varName])

    if (missingVars.length > 0) {
      throw new Error(`Variáveis de ambiente obrigatórias não configuradas: ${missingVars.join(', ')}`)
    }

    // Validar URLs
    if (this.config.NEXT_PUBLIC_SUPABASE_URL && !this.isValidUrl(this.config.NEXT_PUBLIC_SUPABASE_URL)) {
      throw new Error('NEXT_PUBLIC_SUPABASE_URL deve ser uma URL válida')
    }

    // Validar tamanho mínimo de secrets
    const secretVars = ['NEXTAUTH_SECRET', 'JWT_SECRET', 'SESSION_SECRET']
    for (const secretVar of secretVars) {
      const value = this.config[secretVar]
      if (value && value.length < 32) {
        console.warn(`${secretVar} deve ter pelo menos 32 caracteres para máxima segurança`)
      }
    }
  }

  /**
   * Valida se string é URL válida
   */
  private isValidUrl(string: string): boolean {
    try {
      new URL(string)
      return true
    } catch {
      return false
    }
  }

  /**
   * Obtém configuração com valor padrão
   */
  public get(key: string, defaultValue?: string): string {
    const value = this.config[key]
    if (value === undefined) {
      if (defaultValue !== undefined) {
        return defaultValue
      }
      throw new Error(`Configuração não encontrada: ${key}`)
    }
    return value
  }

  /**
   * Obtém configuração booleana
   */
  public getBoolean(key: string, defaultValue: boolean = false): boolean {
    const value = this.config[key]
    if (value === undefined) return defaultValue
    return value.toLowerCase() === 'true'
  }

  /**
   * Obtém configuração numérica
   */
  public getNumber(key: string, defaultValue?: number): number {
    const value = this.config[key]
    if (value === undefined) {
      if (defaultValue !== undefined) {
        return defaultValue
      }
      throw new Error(`Configuração numérica não encontrada: ${key}`)
    }
    
    const numValue = parseInt(value, 10)
    if (isNaN(numValue)) {
      throw new Error(`Configuração ${key} deve ser um número válido, recebido: ${value}`)
    }
    
    return numValue
  }

  /**
   * Obtém array de strings a partir de configuração separada por vírgula
   */
  public getArray(key: string, defaultValue: string[] = []): string[] {
    const value = this.config[key]
    if (!value) return defaultValue
    return value.split(',').map(item => item.trim()).filter(item => item.length > 0)
  }

  /**
   * Obtém configurações de banco de dados
   */
  public getDatabaseConfig() {
    return {
      supabaseUrl: this.get('NEXT_PUBLIC_SUPABASE_URL'),
      supabaseServiceKey: this.get('SUPABASE_SERVICE_ROLE_KEY'),
      supabaseAnonKey: this.get('NEXT_PUBLIC_SUPABASE_ANON_KEY', ''),
    }
  }

  /**
   * Obtém configurações de autenticação
   */
  public getAuthConfig() {
    return {
      nextAuthSecret: this.get('NEXTAUTH_SECRET', this.generateSecret()),
      nextAuthUrl: this.get('NEXTAUTH_URL', 'http://localhost:3000'),
      jwtSecret: this.get('JWT_SECRET', this.generateSecret()),
      sessionSecret: this.get('SESSION_SECRET', this.generateSecret()),
    }
  }

  /**
   * Obtém configurações de segurança
   */
  public getSecurityConfig() {
    return {
      allowedOrigins: this.getArray('ALLOWED_ORIGINS', ['http://localhost:3000']),
      rateLimitEnabled: this.getBoolean('RATE_LIMIT_ENABLED', true),
      encryptionKey: this.get('ENCRYPTION_KEY', this.generateSecret()),
      csrfEnabled: this.getBoolean('CSRF_ENABLED', true),
    }
  }

  /**
   * Obtém configurações de upload
   */
  public getUploadConfig() {
    return {
      maxSize: this.getNumber('UPLOAD_MAX_SIZE', 10 * 1024 * 1024), // 10MB default
      allowedTypes: this.getArray('ALLOWED_FILE_TYPES', ['.jpg', '.jpeg', '.png', '.pdf']),
      uploadPath: this.get('UPLOAD_PATH', '/tmp/uploads'),
    }
  }

  /**
   * Obtém configurações de email
   */
  public getEmailConfig() {
    return {
      smtpHost: this.get('SMTP_HOST', ''),
      smtpPort: this.getNumber('SMTP_PORT', 587),
      smtpUser: this.get('SMTP_USER', ''),
      smtpPass: this.get('SMTP_PASS', ''),
      emailFrom: this.get('EMAIL_FROM', 'noreply@localhost'),
    }
  }

  /**
   * Obtém configurações de logging
   */
  public getLoggingConfig() {
    return {
      level: this.get('LOG_LEVEL', 'info'),
      auditEnabled: this.getBoolean('AUDIT_LOG_ENABLED', true),
      performanceMonitoring: this.getBoolean('PERFORMANCE_MONITORING', false),
    }
  }

  /**
   * Gera secret aleatório para desenvolvimento
   */
  private generateSecret(): string {
    return crypto.randomUUID() + crypto.randomUUID().replace(/-/g, '')
  }

  /**
   * Verifica se está em produção
   */
  public isProduction(): boolean {
    return this.get('NODE_ENV', 'development') === 'production'
  }

  /**
   * Verifica se está em desenvolvimento
   */
  public isDevelopment(): boolean {
    return this.get('NODE_ENV', 'development') === 'development'
  }

  /**
   * Obtém informações do ambiente (sem dados sensíveis)
   */
  public getEnvironmentInfo() {
    return {
      nodeEnv: this.get('NODE_ENV', 'development'),
      version: this.get('APP_VERSION', '1.0.0'),
      buildTime: this.get('BUILD_TIME', new Date().toISOString()),
      features: {
        rateLimiting: this.getBoolean('RATE_LIMIT_ENABLED', true),
        auditLogging: this.getBoolean('AUDIT_LOG_ENABLED', true),
        healthCheck: this.getBoolean('HEALTH_CHECK_ENABLED', true),
        backup: this.getBoolean('BACKUP_ENABLED', false),
      }
    }
  }

  /**
   * Sanitiza configuração para logs (remove dados sensíveis)
   */
  public getSanitizedConfig(): Record<string, any> {
    const sensitiveKeys = [
      'PASSWORD', 'SECRET', 'KEY', 'TOKEN', 'PASS', 'PRIVATE'
    ]

    const sanitized: Record<string, any> = {}

    for (const [key, value] of Object.entries(this.config)) {
      if (value === undefined) continue

      const isSensitive = sensitiveKeys.some(sensitiveKey => 
        key.toUpperCase().includes(sensitiveKey)
      )

      if (isSensitive) {
        sanitized[key] = '***HIDDEN***'
      } else {
        sanitized[key] = value
      }
    }

    return sanitized
  }
}

// Singleton instance
export const configService = ConfigService.getInstance()

// Named exports para facilitar uso
export const databaseConfig = configService.getDatabaseConfig()
export const authConfig = configService.getAuthConfig()
export const securityConfig = configService.getSecurityConfig()
export const uploadConfig = configService.getUploadConfig()
export const emailConfig = configService.getEmailConfig()
export const loggingConfig = configService.getLoggingConfig()

export { ConfigService }
