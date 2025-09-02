import { z } from "zod"
import { CpfValidation } from "@/lib/types/events"

// Função para validar CPF
export function validateCPF(cpf: string): CpfValidation {
  // Remove caracteres não numéricos
  const digitsOnly = cpf.replace(/\D/g, '')
  
  // Verifica se tem 11 dígitos
  if (digitsOnly.length !== 11) {
    return {
      valid: false,
      formatted: cpf,
      digits_only: digitsOnly,
      error: 'CPF deve ter 11 dígitos'
    }
  }
  
  // Verifica se não são todos dígitos iguais
  if (/^(\d)\1{10}$/.test(digitsOnly)) {
    return {
      valid: false,
      formatted: cpf,
      digits_only: digitsOnly,
      error: 'CPF não pode ter todos os dígitos iguais'
    }
  }
  
  // Validação do dígito verificador
  let sum = 0
  let remainder
  
  // Primeiro dígito
  for (let i = 1; i <= 9; i++) {
    sum += parseInt(digitsOnly.substring(i - 1, i)) * (11 - i)
  }
  remainder = (sum * 10) % 11
  if (remainder === 10 || remainder === 11) remainder = 0
  if (remainder !== parseInt(digitsOnly.substring(9, 10))) {
    return {
      valid: false,
      formatted: cpf,
      digits_only: digitsOnly,
      error: 'CPF inválido - primeiro dígito verificador'
    }
  }
  
  // Segundo dígito
  sum = 0
  for (let i = 1; i <= 10; i++) {
    sum += parseInt(digitsOnly.substring(i - 1, i)) * (12 - i)
  }
  remainder = (sum * 10) % 11
  if (remainder === 10 || remainder === 11) remainder = 0
  if (remainder !== parseInt(digitsOnly.substring(10, 11))) {
    return {
      valid: false,
      formatted: cpf,
      digits_only: digitsOnly,
      error: 'CPF inválido - segundo dígito verificador'
    }
  }
  
  // Formata o CPF válido
  const formatted = `${digitsOnly.slice(0, 3)}.${digitsOnly.slice(3, 6)}.${digitsOnly.slice(6, 9)}-${digitsOnly.slice(9, 11)}`
  
  return {
    valid: true,
    formatted,
    digits_only: digitsOnly
  }
}

// Função para mascarar CPF
export function maskCPF(cpf: string): string {
  const digitsOnly = cpf.replace(/\D/g, '')
  if (digitsOnly.length !== 11) return cpf
  
  return `${digitsOnly.slice(0, 3)}.${digitsOnly.slice(3, 6)}.${digitsOnly.slice(6, 9)}-${digitsOnly.slice(9, 11)}`
}

// Função para ocultar CPF (mostrar apenas primeiros e últimos dígitos)
export function hideCPF(cpf: string): string {
  const digitsOnly = cpf.replace(/\D/g, '')
  if (digitsOnly.length !== 11) return '***.***.***-**'
  
  return `${digitsOnly.slice(0, 3)}.***.***.${digitsOnly.slice(9, 11)}`
}

// Schema Zod para validação de CPF
export const cpfSchema = z
  .string()
  .min(1, "CPF é obrigatório")
  .refine((cpf) => {
    const validation = validateCPF(cpf)
    return validation.valid
  }, {
    message: "CPF inválido"
  })
  .transform((cpf) => validateCPF(cpf).digits_only)

// Schema para dados do evento
export const eventSchema = z.object({
  title: z.string().min(1, "Título é obrigatório").max(200, "Título muito longo"),
  description: z.string().max(2000, "Descrição muito longa").optional(),
  event_type: z.string().transform((val) => val.toUpperCase()).refine((val) => ['CAPACITACAO', 'WORKSHOP', 'PALESTRA', 'CURSO', 'SEMINARIO', 'WEBINAR', 'TREINAMENTO'].includes(val), {
    message: "Tipo de evento inválido"
  }).default('CAPACITACAO'),
  category_id: z.string()
    .transform((val) => {
      // Se for string vazia ou não for um UUID válido, retorna null
      if (!val || val.trim() === '') return null
      // Verifica se é um UUID válido (formato: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      return uuidRegex.test(val) ? val : null
    })
    .nullable()
    .optional(),
  start_date: z.string()
    .refine(isValidDateString, "Formato de data inválido")
    .transform(normalizeDateString),
  end_date: z.string()
    .refine(isValidDateString, "Formato de data inválido")
    .transform(normalizeDateString),
  hora_inicio: z.string().optional().nullable(),
  hora_fim: z.string().optional().nullable(),
  turno: z.enum(['MANHÃ', 'TARDE', 'NOITE']).optional(),
  cidade: z.string().min(1, "Cidade é obrigatória").max(100, "Nome da cidade muito longo"),
  local_texto: z.string().max(200, "Local muito longo").optional(),
  is_online: z.boolean().default(false),
  online_link: z.string().url("URL inválida").optional().nullable().or(z.literal('')),
  max_participants: z.number().int().min(0).optional().nullable().or(z.literal('')).transform(val => {
    if (val === '' || val === undefined || val === null) return null
    return Number(val)
  }),
  price: z.number().min(0, "Preço não pode ser negativo").default(0),
  status: z.enum(['PENDENTE', 'CONFIRMADO', 'ADIADO', 'CANCELADO', 'CONCLUIDO']),
  instructor_name: z.string().max(100, "Nome do instrutor muito longo").optional().nullable(),
  instructor_email: z.string().email("Email inválido").optional().nullable().or(z.literal('')),
  certificate_available: z.boolean().default(false),
  notas: z.string().max(1000, "Notas muito longas").optional(),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  equipe_ids: z.array(z.string().uuid()).default([]),
  papeis: z.record(z.string(), z.string()).default({}),
  // Campos do Google Drive
  drive_folder_id: z.string().optional().nullable(),
  drive_folder_url: z.string().url("URL do Google Drive inválida").optional().nullable().or(z.literal(''))
}).refine((data) => new Date(data.start_date) <= new Date(data.end_date), {
  message: "Data de início deve ser anterior ou igual à data de fim",
  path: ["end_date"]
}).refine((data) => {
  if (data.hora_inicio && data.hora_fim) {
    const [startHour, startMin] = data.hora_inicio.split(':').map(Number)
    const [endHour, endMin] = data.hora_fim.split(':').map(Number)
    const startMinutes = startHour * 60 + startMin
    const endMinutes = endHour * 60 + endMin
    return startMinutes < endMinutes
  }
  return true
}, {
  message: "Horário de início deve ser anterior ao horário de fim",
  path: ["hora_fim"]
})

// Schema para participante
export const participanteSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório").max(100, "Nome muito longo"),
  cpf: cpfSchema,
  email: z.string().email("Email inválido").optional().or(z.literal('')),
  telefone: z.string().max(20, "Telefone muito longo").optional(),
  nascimento: z.string().date().optional().or(z.literal('')),
  escola: z.string().max(100, "Nome da escola muito longo").optional(),
  observacoes: z.string().max(500, "Observações muito longas").optional()
})

// Schema para membro da equipe
export const equipeSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório").max(100, "Nome muito longo"),
  funcao: z.string().max(50, "Função muito longa").optional(),
  email: z.string().email("Email inválido").optional().or(z.literal('')),
  telefone: z.string().max(20, "Telefone muito longo").optional(),
  avatar_url: z.string().url("URL do avatar inválida").optional().or(z.literal('')),
  ativo: z.boolean().default(true)
})

// Schema para filtros de busca
export const searchFiltersSchema = z.object({
  search: z.string().max(100).optional(),
  category: z.string().uuid().optional(),
  event_type: z.string().optional(),
  status: z.string().optional(),
  turno: z.enum(['MANHÃ', 'TARDE', 'NOITE']).optional(),
  cidade: z.string().max(100).optional(),
  responsavel: z.string().uuid().optional(),
  date_from: z.string().date().optional(),
  date_to: z.string().date().optional(),
  price_min: z.number().min(0).optional(),
  price_max: z.number().min(0).optional(),
  is_online: z.boolean().optional(),
  has_certificate: z.boolean().optional(),
  has_participants: z.boolean().optional()
}).refine((data) => {
  if (data.date_from && data.date_to) {
    return new Date(data.date_from) <= new Date(data.date_to)
  }
  return true
}, {
  message: "Data inicial deve ser anterior à data final",
  path: ["date_to"]
}).refine((data) => {
  if (data.price_min && data.price_max) {
    return data.price_min <= data.price_max
  }
  return true
}, {
  message: "Preço mínimo deve ser menor que o máximo",
  path: ["price_max"]
})

// Função para validar se uma data não está no passado
export function validateFutureDate(date: string, allowPast = false): boolean {
  if (allowPast) return true
  
  const eventDate = new Date(date)
  const now = new Date()
  now.setHours(0, 0, 0, 0) // Zera as horas para comparar apenas a data
  
  return eventDate >= now
}

// Função para validar conflitos de horário de eventos
export function validateEventScheduleConflict(
  startDate: string,
  endDate: string,
  cidade: string,
  localTexto: string,
  eventId?: string
): boolean {
  // Esta função seria implementada para verificar conflitos no banco
  // Por enquanto, retorna true (sem conflitos)
  // Na implementação real, consultaria o banco de dados
  return true
}

// Função para sanitizar dados de entrada
export function sanitizeInput(input: string): string {
  return input.trim().replace(/\s+/g, ' ')
}

// Função para validar string de data
export function isValidDateString(dateString: string): boolean {
  if (!dateString) return false
  
  // Tenta parsear a data
  const date = new Date(dateString)
  
  // Verifica se a data é válida
  return !isNaN(date.getTime())
}

// Função para normalizar string de data
export function normalizeDateString(dateString: string): string {
  const date = new Date(dateString)
  // Retorna como timestamp ISO para compatibilidade com o banco
  return date.toISOString()
}

// Função para validar formato de telefone brasileiro
export function validateBrazilianPhone(phone: string): boolean {
  const digitsOnly = phone.replace(/\D/g, '')
  // Aceita celular (11 dígitos) ou fixo (10 dígitos) com DDD
  return /^(\d{10}|\d{11})$/.test(digitsOnly)
}

// Função para formatar telefone
export function formatPhone(phone: string): string {
  const digitsOnly = phone.replace(/\D/g, '')
  
  if (digitsOnly.length === 11) {
    // Celular: (11) 99999-9999
    return `(${digitsOnly.slice(0, 2)}) ${digitsOnly.slice(2, 7)}-${digitsOnly.slice(7)}`
  } else if (digitsOnly.length === 10) {
    // Fixo: (11) 9999-9999
    return `(${digitsOnly.slice(0, 2)}) ${digitsOnly.slice(2, 6)}-${digitsOnly.slice(6)}`
  }
  
  return phone
}

// Tipos derivados dos schemas
export type EventFormData = z.infer<typeof eventSchema>
export type ParticipanteFormData = z.infer<typeof participanteSchema>
export type EquipeFormData = z.infer<typeof equipeSchema>
export type SearchFiltersData = z.infer<typeof searchFiltersSchema>
 
