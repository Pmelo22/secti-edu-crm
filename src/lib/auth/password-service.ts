import bcrypt from 'bcryptjs'
import crypto from 'crypto'

/**
 * Serviço de Hash de Senhas
 * Implementa bcrypt com salt e validações de segurança
 */

class PasswordService {
  // Configurações de segurança
  private static readonly SALT_ROUNDS = 12 // Custo computacional
  private static readonly MIN_LENGTH = 8
  private static readonly MAX_LENGTH = 128

  /**
   * Gera hash da senha usando bcrypt
   */
  static async hashPassword(password: string): Promise<string> {
    if (!password || typeof password !== 'string') {
      throw new Error('Senha deve ser uma string não vazia')
    }

    if (password.length < this.MIN_LENGTH) {
      throw new Error(`Senha deve ter pelo menos ${this.MIN_LENGTH} caracteres`)
    }

    if (password.length > this.MAX_LENGTH) {
      throw new Error(`Senha deve ter no máximo ${this.MAX_LENGTH} caracteres`)
    }

    try {
      // Gerar salt aleatório e criar hash
      const salt = await bcrypt.genSalt(this.SALT_ROUNDS)
      const hash = await bcrypt.hash(password, salt)
      return hash
    } catch (error) {
      console.error('Erro ao criar hash da senha:', error)
      throw new Error('Erro interno ao processar senha')
    }
  }

  /**
   * Verifica se senha corresponde ao hash
   */
  static async verifyPassword(password: string, hash: string): Promise<boolean> {
    if (!password || !hash || typeof password !== 'string' || typeof hash !== 'string') {
      return false
    }

    try {
      return await bcrypt.compare(password, hash)
    } catch (error) {
      console.error('Erro ao verificar senha:', error)
      return false
    }
  }

  /**
   * Valida força da senha
   */
  static validatePasswordStrength(password: string): {
    valid: boolean
    score: number
    feedback: string[]
    strength: 'muito-fraca' | 'fraca' | 'media' | 'forte' | 'muito-forte'
  } {
    const feedback: string[] = []
    let score = 0

    if (!password) {
      return {
        valid: false,
        score: 0,
        feedback: ['Senha é obrigatória'],
        strength: 'muito-fraca'
      }
    }

    // Verificar comprimento
    if (password.length < this.MIN_LENGTH) {
      feedback.push(`Deve ter pelo menos ${this.MIN_LENGTH} caracteres`)
    } else if (password.length >= 12) {
      score += 2
    } else {
      score += 1
    }

    // Verificar caracteres minúsculos
    if (/[a-z]/.test(password)) {
      score += 1
    } else {
      feedback.push('Deve conter pelo menos uma letra minúscula')
    }

    // Verificar caracteres maiúsculos
    if (/[A-Z]/.test(password)) {
      score += 1
    } else {
      feedback.push('Deve conter pelo menos uma letra maiúscula')
    }

    // Verificar números
    if (/[0-9]/.test(password)) {
      score += 1
    } else {
      feedback.push('Deve conter pelo menos um número')
    }

    // Verificar caracteres especiais
    if (/[^a-zA-Z0-9]/.test(password)) {
      score += 1
    } else {
      feedback.push('Deve conter pelo menos um caractere especial')
    }

    // Verificar variedade de caracteres
    if (password.length >= 8 && /[a-z]/.test(password) && /[A-Z]/.test(password) && 
        /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password)) {
      score += 1
    }

    // Penalizar sequências comuns
    if (/(.)\1{2,}/.test(password)) {
      score -= 1
      feedback.push('Evite repetir o mesmo caractere consecutivamente')
    }

    // Penalizar sequências óbvias
    const sequences = ['123', 'abc', 'qwe', 'asd', 'zxc']
    if (sequences.some(seq => password.toLowerCase().includes(seq))) {
      score -= 1
      feedback.push('Evite sequências óbvias de caracteres')
    }

    // Determinar força
    let strength: 'muito-fraca' | 'fraca' | 'media' | 'forte' | 'muito-forte'
    if (score <= 1) strength = 'muito-fraca'
    else if (score <= 2) strength = 'fraca'
    else if (score <= 4) strength = 'media'
    else if (score <= 6) strength = 'forte'
    else strength = 'muito-forte'

    const valid = score >= 4 && feedback.length === 0

    return { valid, score, feedback, strength }
  }

  /**
   * Gera senha aleatória segura
   */
  static generateSecurePassword(length: number = 16): string {
    if (length < this.MIN_LENGTH || length > this.MAX_LENGTH) {
      throw new Error(`Comprimento deve estar entre ${this.MIN_LENGTH} e ${this.MAX_LENGTH}`)
    }

    const lowercase = 'abcdefghijklmnopqrstuvwxyz'
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    const numbers = '0123456789'
    const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?'

    let password = ''
    
    // Garantir pelo menos um de cada tipo
    password += lowercase[crypto.randomInt(lowercase.length)]
    password += uppercase[crypto.randomInt(uppercase.length)]
    password += numbers[crypto.randomInt(numbers.length)]
    password += symbols[crypto.randomInt(symbols.length)]

    // Preencher o resto aleatoriamente
    const allChars = lowercase + uppercase + numbers + symbols
    for (let i = password.length; i < length; i++) {
      password += allChars[crypto.randomInt(allChars.length)]
    }

    // Embaralhar a senha
    return password.split('').sort(() => crypto.randomInt(3) - 1).join('')
  }

  /**
   * Verifica se senha está comprometida (lista de senhas comuns)
   */
  static isCommonPassword(password: string): boolean {
    const commonPasswords = [
      '123456', 'password', '123456789', '12345678', '12345',
      '1234567', '1234567890', 'qwerty', 'abc123', 'Password',
      'password123', 'admin', 'letmein', 'welcome', 'monkey',
      '1234', 'dragon', 'master', 'hello', 'login',
      'soccer', 'sunshine', 'princess', 'freedom', 'whatever',
      'nicole', 'jordan', 'michelle', 'maggie', 'lovely'
    ]

    return commonPasswords.includes(password.toLowerCase())
  }

  /**
   * Força atualização de hash se necessário (para migração)
   */
  static async shouldRehash(hash: string): Promise<boolean> {
    try {
      // Verificar se o hash foi gerado com salt rounds suficientes
      const saltInfo = hash.split('$')
      if (saltInfo.length < 4) return true // Hash inválido
      
      const rounds = parseInt(saltInfo[2], 10)
      return rounds < this.SALT_ROUNDS
    } catch {
      return true // Em caso de erro, forçar rehash
    }
  }

  /**
   * Gera token de reset de senha
   */
  static generateResetToken(): { token: string; expires: Date } {
    const token = crypto.randomBytes(32).toString('hex')
    const expires = new Date(Date.now() + 15 * 60 * 1000) // 15 minutos
    
    return { token, expires }
  }

  /**
   * Valida token de reset
   */
  static validateResetToken(token: string, storedToken: string, expires: Date): boolean {
    if (!token || !storedToken || !expires) return false
    
    // Verificar se token não expirou
    if (new Date() > expires) return false
    
    // Comparação segura contra timing attacks
    return crypto.timingSafeEqual(
      Buffer.from(token, 'hex'),
      Buffer.from(storedToken, 'hex')
    )
  }

  /**
   * Limpa dados sensíveis da memória (best effort)
   */
  static clearSensitiveData(password: string): void {
    // Node.js não permite limpeza completa de strings
    // Esta é uma implementação simbólica
    if (password && typeof password === 'string') {
      password = ''
    }
  }
}

export { PasswordService }
