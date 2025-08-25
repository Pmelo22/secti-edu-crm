import { Event } from '@/lib/types/events'
import { CATEGORIES, CATEGORY_NAMES } from '@/lib/categories'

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
    // Remover o filtro de categoria da query da API por enquanto
    // pois vamos filtrar no frontend usando as categorias estáticas
    const { category, ...apiFilters } = filters

    // Construir query string
    const queryParams = new URLSearchParams()
    Object.entries(apiFilters).forEach(([key, value]) => {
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

    // Filtrar por categoria no frontend se necessário
    if (category && category !== 'all') {
      result.data = result.data.filter((event: Event) => {
        const eventTitle = event.title?.toLowerCase() || ''
        const eventDescription = event.description?.toLowerCase() || ''
        const categoryLower = category.toLowerCase()
        
        // Primeiro: tentar correspondência exata com o título do evento
        if (eventTitle.includes(categoryLower)) {
          return true
        }
        
        // Segundo: usar palavras-chave mais específicas e restritivas
        let matches = false
        
        switch (category) {
          case 'Oficina de Robótica (Básica e/ou Avançada)':
            matches = eventTitle.includes('robótica') && 
                     (eventTitle.includes('básica') || eventTitle.includes('avançada') || eventTitle.includes('arduino') || eventTitle.includes('maker'))
            break
            
          case 'Oficina de Impressão 3D':
            matches = (eventTitle.includes('impressão') && eventTitle.includes('3d')) || 
                     eventTitle.includes('impressora') || 
                     eventTitle.includes('prototipagem')
            break
            
          case 'Oficina de Canva':
            matches = eventTitle.includes('canva') && !eventTitle.includes('vídeo') && !eventTitle.includes('video')
            break
            
          case 'Oficina de Games':
            matches = (eventTitle.includes('games') || eventTitle.includes('jogos')) && 
                     !eventTitle.includes('ia') && !eventTitle.includes('canva')
            break
            
          case 'Oficina de Informática Básica':
            matches = eventTitle.includes('informática') && eventTitle.includes('básica')
            break
            
          case 'Robótica Maker':
            matches = eventTitle.includes('robótica') && eventTitle.includes('maker')
            break
            
          case 'Criação de Vídeos com Canva':
            matches = (eventTitle.includes('vídeo') || eventTitle.includes('video')) && 
                     (eventTitle.includes('canva') || eventDescription.includes('canva'))
            break
            
          case 'Oficina de IA Generativa':
            matches = eventTitle.includes('ia generativa') || 
                     (eventTitle.includes('ia') && eventTitle.includes('generativa')) ||
                     (eventTitle.includes('inteligência') && eventTitle.includes('artificial'))
            break
            
          default:
            matches = false
        }
        
        return matches
      })
    }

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

  // Retornar as categorias estáticas em vez de extrair dos eventos
  static getAvailableCategories(): Array<{id: string, nome: string, cor: string}> {
    // Converter as categorias estáticas para o formato esperado
    const staticCategories = CATEGORIES.map(category => ({
      id: category.id,
      nome: category.name,
      cor: category.color
    }))
    
    return staticCategories
  }

  // Manter método antigo para compatibilidade, mas usar categorias estáticas
  static extractCategories(events: Event[]): Array<{id: string, nome: string, cor: string}> {
    return this.getAvailableCategories()
  }

  static extractCities(events: Event[]): string[] {
    const uniqueCities = Array.from(
      new Set(events.map((event: Event) => event.cidade).filter(Boolean))
    ) as string[]
    
    return uniqueCities
  }

  // Método para obter nomes das categorias para o filtro
  static getCategoryNames(): string[] {
    return CATEGORY_NAMES
  }

  // Método para obter categoria por ID
  static getCategoryById(id: string) {
    return CATEGORIES.find(cat => cat.id === id)
  }

  // Método para obter categoria por nome
  static getCategoryByName(name: string) {
    return CATEGORIES.find(cat => cat.name === name)
  }
}
