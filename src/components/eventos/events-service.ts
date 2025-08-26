import { Event } from '@/lib/types/events'

export interface SearchFilters {
  search?: string
  category?: string
  event_type?: string
  status?: string
  turno?: 'MANHÃ' | 'TARDE' | 'NOITE'
  cidade?: string
  responsavel?: string
  date_from?: string
  date_to?: string
  price_min?: number
  price_max?: number
  is_online?: boolean
  has_certificate?: boolean
}

export interface EventsResponse {
  success: boolean
  data: Event[]
  total: number
  error?: string
}

export class EventsService {
  static async fetchEvents(filters: SearchFilters = {}): Promise<EventsResponse> {
    // Construir query string com TODOS os filtros incluindo categoria
    const queryParams = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value.toString())
      }
    })

    const response = await fetch(`/api/events?${queryParams.toString()}`)
    
    if (!response.ok) {
      throw new Error('Erro ao carregar eventos')
    }

    const result = await response.json()
    
    if (!result.success) {
      throw new Error(result.error || 'Erro ao carregar eventos')
    }

    // Retornar dados diretamente da API (sem filtro adicional no frontend)
    return result
  }

  static async createEvent(eventData: any): Promise<any> {
    const response = await fetch('/api/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventData),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Erro ao criar evento')
    }

    const result = await response.json()
    
    if (!result.success) {
      throw new Error(result.error || 'Erro ao criar evento')
    }

    return result
  }

  static sortEvents(events: Event[], sortType: string): Event[] {
    if (sortType === 'none') {
      return events
    }
    
    return [...events].sort((a, b) => {
      const dateA = new Date(a.start_date)
      const dateB = new Date(b.start_date)
      
      switch (sortType) {
        case 'date_asc': // Mais próximos primeiro (data crescente)
          return dateA.getTime() - dateB.getTime()
          
        case 'date_desc': // Mais recentes primeiro (data decrescente)
          return dateB.getTime() - dateA.getTime()
          
        case 'title_asc': // Ordem alfabética A-Z
          return a.title.localeCompare(b.title)
          
        case 'title_desc': // Ordem alfabética Z-A
          return b.title.localeCompare(a.title)
          
        default:
          return 0
      }
    })
  }

  // Buscar categorias dinâmicas do banco de dados
  static async getAvailableCategories(): Promise<Array<{id: string, nome: string, cor: string}>> {
    try {
      const response = await fetch('/api/categories')
      if (response.ok) {
        const data = await response.json()
        return data || []
      }
    } catch (error) {
      console.error('Erro ao buscar categorias:', error)
    }
    
    // Fallback para categorias padrão
    return [
      { id: '1', nome: 'Robótica', cor: '#E74C3C' },
      { id: '2', nome: 'Inteligência Artificial', cor: '#9B59B6' },
      { id: '3', nome: 'Games', cor: '#3498DB' },
      { id: '4', nome: 'Informática', cor: '#2ECC71' },
      { id: '5', nome: 'Design', cor: '#F39C12' },
      { id: '6', nome: 'Programação', cor: '#E67E22' },
      { id: '7', nome: 'Impressão 3D', cor: '#1ABC9C' },
      { id: '8', nome: 'Eletrônica', cor: '#34495E' }
    ]
  }

  // Manter método antigo para compatibilidade
  static async extractCategories(events: Event[]): Promise<Array<{id: string, nome: string, cor: string}>> {
    return this.getAvailableCategories()
  }

  static extractCities(events: Event[]): string[] {
    const uniqueCities = Array.from(
      new Set(events.map((event: Event) => event.cidade).filter(Boolean))
    ) as string[]
    
    return uniqueCities
  }
}
