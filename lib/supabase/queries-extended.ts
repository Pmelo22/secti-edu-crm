// Client-side queries - usando apenas dados mock até implementar client supabase
import { 
  Event, 
  Equipe, 
  Participante, 
  EventStats, 
  SearchFilters,
  EventParticipante,
  EventEquipe
} from "@/lib/types/events"
import { maskCPF, hideCPF } from "@/lib/validations/schemas"

// ============================================================================
// QUERIES DE EVENTOS
// ============================================================================

export async function getEvents(filters: SearchFilters = {}): Promise<Event[]> {
  console.log("Using mock events data")
  return getMockEvents()
}

export async function getEventById(id: string): Promise<Event | null> {
  const mockEvents = getMockEvents()
  return mockEvents.find(event => event.id === id) || null
}

export async function getUpcomingEvents(limit = 5): Promise<Event[]> {
  const now = new Date().toISOString()
  return getMockEvents().slice(0, limit)
}

export async function getNextEvent(): Promise<Event | null> {
  const upcomingEvents = await getUpcomingEvents(1)
  return upcomingEvents[0] || null
}

// ============================================================================
// QUERIES DE EQUIPE
// ============================================================================

export async function getEquipe(): Promise<Equipe[]> {
  return getMockEquipe()
}

export async function getEquipeById(id: string): Promise<Equipe | null> {
  const mockEquipe = getMockEquipe()
  return mockEquipe.find(membro => membro.id === id) || null
}

// ============================================================================
// QUERIES DE PARTICIPANTES
// ============================================================================

export async function getEventParticipants(eventId: string, showCPF = false): Promise<EventParticipante[]> {
  return getMockEventParticipants(eventId)
}

export async function getParticipanteByCPF(cpf: string): Promise<Participante | null> {
  return null
}

// ============================================================================
// QUERIES DE ESTATÍSTICAS
// ============================================================================

export async function getEventStats(): Promise<EventStats> {
  return getMockStats()
}

// ============================================================================
// QUERIES DE FILTROS
// ============================================================================

export async function getFilterOptions() {
  return getMockFilterOptions()
}

// ============================================================================
// DADOS MOCK (FALLBACK)
// ============================================================================

function getMockEvents(): Event[] {
  return [
    {
      id: "1",
      title: "Workshop de React Avançado",
      nome_popular: "React Avançado",
      description: "Aprenda React com hooks, context e performance",
      event_type: "workshop",
      start_date: "2025-01-15T09:00:00-03:00",
      end_date: "2025-01-15T17:00:00-03:00",
      turno: "MANHA",
      cidade: "São Paulo",
      location: "Laboratório de Informática 1",
      local_texto: "Lab 1 - Prédio Principal",
      is_online: false,
      online_link: null,
      max_participants: 25,
      current_participants: 12,
      price: 299,
      status: "CONFIRMADO",
      instructor_name: "Carlos Eduardo Lima",
      instructor_email: "carlos.lima@secti.edu.br",
      certificate_available: true,
      notas: "Trazer notebook próprio",
      created_at: "2024-12-01T10:00:00Z",
      event_categories: {
        id: "1",
        name: "Programação",
        color: "#3B82F6"
      }
    },
    {
      id: "2",
      title: "Curso de Design UX/UI",
      nome_popular: "Design UX/UI",
      description: "Fundamentos de design de interfaces de usuário",
      event_type: "course",
      start_date: "2025-01-20T14:00:00-03:00",
      end_date: "2025-01-22T18:00:00-03:00",
      turno: "TARDE",
      cidade: "São Paulo",
      location: "Sala de Design",
      local_texto: "Sala 201 - Prédio Criativo",
      is_online: false,
      online_link: null,
      max_participants: 20,
      current_participants: 16,
      price: 450,
      status: "CONFIRMADO",
      instructor_name: "Maria Santos",
      instructor_email: "maria.santos@secti.edu.br",
      certificate_available: true,
      notas: "Material incluso",
      created_at: "2024-12-05T10:00:00Z",
      event_categories: {
        id: "2",
        name: "Design",
        color: "#8B5CF6"
      }
    },
    {
      id: "3",
      title: "Seminário de Inteligência Artificial",
      nome_popular: "IA Seminário",
      description: "Tendências e aplicações da IA na educação",
      event_type: "seminar",
      start_date: "2025-01-25T19:00:00-03:00",
      end_date: "2025-01-25T21:00:00-03:00",
      turno: "NOITE",
      cidade: "Rio de Janeiro",
      location: "Auditório Principal",
      local_texto: "Auditório - Campus Central",
      is_online: true,
      online_link: "https://meet.google.com/xyz-abc-def",
      max_participants: 100,
      current_participants: 75,
      price: 0,
      status: "CONFIRMADO",
      instructor_name: "Dr. João Pereira",
      instructor_email: "joao.pereira@secti.edu.br",
      certificate_available: true,
      notas: "Evento gratuito",
      created_at: "2024-12-10T10:00:00Z",
      event_categories: {
        id: "3",
        name: "Tecnologia",
        color: "#10B981"
      }
    }
  ]
}

function getMockEquipe(): Equipe[] {
  return [
    {
      id: "1",
      nome: "Ana Silva Santos",
      funcao: "Coordenadora Pedagógica",
      email: "ana.santos@secti.edu.br",
      telefone: "11987654321",
      avatar_url: "/avatars/ana.jpg",
      ativo: true,
      created_at: "2024-01-01T00:00:00Z"
    },
    {
      id: "2",
      nome: "Carlos Eduardo Lima",
      funcao: "Instrutor de Tecnologia",
      email: "carlos.lima@secti.edu.br",
      telefone: "11987654322",
      avatar_url: "/avatars/carlos.jpg",
      ativo: true,
      created_at: "2024-01-15T00:00:00Z"
    },
    {
      id: "3",
      nome: "Maria Santos",
      funcao: "Designer Instrucional",
      email: "maria.santos@secti.edu.br",
      telefone: "11987654323",
      avatar_url: "/avatars/maria.jpg",
      ativo: true,
      created_at: "2024-02-01T00:00:00Z"
    },
    {
      id: "4",
      nome: "Dr. João Pereira",
      funcao: "Pesquisador em IA",
      email: "joao.pereira@secti.edu.br",
      telefone: "21987654324",
      avatar_url: "/avatars/joao.jpg",
      ativo: true,
      created_at: "2024-02-15T00:00:00Z"
    },
    {
      id: "5",
      nome: "Patricia Lima",
      funcao: "Assistente Administrativo",
      email: "patricia.lima@secti.edu.br",
      telefone: "11987654325",
      avatar_url: "/avatars/patricia.jpg",
      ativo: false,
      created_at: "2024-01-10T00:00:00Z"
    }
  ]
}

function getMockEventParticipants(eventId: string): EventParticipante[] {
  return [
    {
      event_id: eventId,
      participante_id: "1",
      presenca: true,
      checkin_at: "2025-01-15T08:45:00-03:00",
      checkout_at: null,
      observacoes: "Participação ativa",
      created_at: "2024-12-01T10:00:00Z",
      participante: {
        id: "1",
        nome: "João Carlos Silva",
        cpf: "123.***.***-01",
        email: "joao.silva@email.com",
        telefone: "11987654321",
        nascimento: "1995-03-15",
        escola: "FATEC São Paulo",
        observacoes: "Estudante de Sistemas",
        created_at: "2024-12-01T10:00:00Z"
      }
    },
    {
      event_id: eventId,
      participante_id: "2",
      presenca: false,
      checkin_at: null,
      checkout_at: null,
      observacoes: "Ausente",
      created_at: "2024-12-02T10:00:00Z",
      participante: {
        id: "2",
        nome: "Ana Paula Costa",
        cpf: "456.***.***-02",
        email: "ana.costa@email.com",
        telefone: "11987654322",
        nascimento: "1992-07-20",
        escola: "USP",
        observacoes: "Professora",
        created_at: "2024-12-02T10:00:00Z"
      }
    }
  ]
}

function getMockStats(): EventStats {
  return {
    total_events: 12,
    published_events: 8,
    confirmed_events: 8,
    pending_events: 2,
    total_participants: 156,
    upcoming_events: 5,
    events_by_status: {
      'CONFIRMADO': 8,
      'PENDENTE': 2,
      'CONCLUIDO': 2
    },
    events_by_city: {
      'São Paulo': 6,
      'Rio de Janeiro': 4,
      'Belo Horizonte': 2
    },
    events_by_turno: {
      MANHA: 5,
      TARDE: 4,
      NOITE: 3
    }
  }
}

function getMockFilterOptions() {
  return {
    categories: [
      { id: "1", name: "Programação", color: "#3B82F6" },
      { id: "2", name: "Design", color: "#8B5CF6" },
      { id: "3", name: "Tecnologia", color: "#10B981" }
    ],
    eventTypes: ["workshop", "seminar", "course"],
    cities: ["São Paulo", "Rio de Janeiro", "Belo Horizonte"],
    equipe: [
      { id: "1", nome: "Ana Silva Santos", funcao: "Coordenadora" },
      { id: "2", nome: "Carlos Eduardo Lima", funcao: "Instrutor" },
      { id: "3", nome: "Maria Santos", funcao: "Designer" },
      { id: "4", nome: "Dr. João Pereira", funcao: "Pesquisador" }
    ],
    priceRange: { min: 0, max: 500 },
    turnos: [
      { value: 'MANHA', label: 'Manhã' },
      { value: 'TARDE', label: 'Tarde' },
      { value: 'NOITE', label: 'Noite' }
    ],
    status: [
      { value: 'PENDENTE', label: 'Pendente' },
      { value: 'CONFIRMADO', label: 'Confirmado' },
      { value: 'CONCLUIDO', label: 'Concluído' }
    ]
  }
}
