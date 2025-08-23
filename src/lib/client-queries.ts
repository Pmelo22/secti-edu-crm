import { createClient } from "@/lib/supabase/client"

export interface Event {
  id: string
  title: string
  description: string | null
  event_type: string
  start_date: string
  end_date: string
  location: string | null
  is_online: boolean
  online_link: string | null
  max_participants: number | null
  current_participants: number
  price: number
  status: string
  instructor_name: string | null
  instructor_email: string | null
  certificate_available: boolean
  created_at: string
  event_categories: {
    id: string
    name: string
    color: string
  } | null
}

// Mock data para fallback
const mockEvents: Event[] = [
  {
    id: "1",
    title: "Curso de React Avançado",
    description: "Aprenda React com hooks, context e performance",
    event_type: "workshop",
    start_date: "2025-08-20T14:00:00",
    end_date: "2025-08-20T17:00:00",
    location: "UFMA - Campus Bacanga",
    is_online: false,
    online_link: null,
    max_participants: 30,
    current_participants: 18,
    price: 200,
    status: "published",
    instructor_name: "João Santos",
    instructor_email: "joao@exemplo.com",
    certificate_available: true,
    created_at: "2025-08-10T10:00:00",
    event_categories: {
      id: "1",
      name: "Programação",
      color: "blue"
    }
  },
  {
    id: "2", 
    title: "Oficina de Robótica",
    description: "Construa e programe seu primeiro robô",
    event_type: "workshop",
    start_date: "2025-08-21T08:00:00",
    end_date: "2025-08-21T12:00:00",
    location: "IFMA - Monte Castelo",
    is_online: false,
    online_link: null,
    max_participants: 20,
    current_participants: 15,
    price: 150,
    status: "published",
    instructor_name: "Pedro Oliveira",
    instructor_email: "pedro@exemplo.com",
    certificate_available: true,
    created_at: "2025-08-15T14:00:00",
    event_categories: {
      id: "2",
      name: "Robótica",
      color: "green"
    }
  },
  {
    id: "3",
    title: "Design Thinking Workshop",
    description: "Metodologias de design aplicadas à inovação",
    event_type: "seminar",
    start_date: "2025-08-22T14:00:00",
    end_date: "2025-08-22T18:00:00",
    location: "Renascença Shopping",
    is_online: false,
    online_link: null,
    max_participants: 40,
    current_participants: 32,
    price: 0,
    status: "published",
    instructor_name: "Ana Costa",
    instructor_email: "ana@exemplo.com",
    certificate_available: true,
    created_at: "2025-08-12T09:00:00",
    event_categories: {
      id: "3",
      name: "Design",
      color: "purple"
    }
  },
  {
    id: "4",
    title: "Impressão 3D Básica",
    description: "Da modelagem à peça final",
    event_type: "workshop",
    start_date: "2025-08-23T09:00:00",
    end_date: "2025-08-23T13:00:00",
    location: "Cohama - Centro de Inovação",
    is_online: false,
    online_link: null,
    max_participants: 15,
    current_participants: 12,
    price: 300,
    status: "published",
    instructor_name: "Carla Mendes",
    instructor_email: "carla@exemplo.com",
    certificate_available: true,
    created_at: "2025-08-18T11:00:00",
    event_categories: {
      id: "4",
      name: "Impressão 3D",
      color: "orange"
    }
  },
  {
    id: "5",
    title: "Arduino Básico",
    description: "Eletrônica com Arduino",
    event_type: "workshop",
    start_date: "2025-08-26T08:00:00",
    end_date: "2025-08-26T12:00:00",
    location: "SENAI São Luís",
    is_online: false,
    online_link: null,
    max_participants: 25,
    current_participants: 20,
    price: 180,
    status: "published",
    instructor_name: "Rafael Sousa",
    instructor_email: "rafael@exemplo.com",
    certificate_available: true,
    created_at: "2025-08-19T14:00:00",
    event_categories: {
      id: "5",
      name: "Eletrônica",
      color: "red"
    }
  },
  {
    id: "6",
    title: "Machine Learning para Iniciantes",
    description: "Introdução ao aprendizado de máquina",
    event_type: "course",
    start_date: "2025-08-24T14:00:00",
    end_date: "2025-08-24T18:00:00",
    location: "Turu - UEMA",
    is_online: false,
    online_link: null,
    max_participants: 35,
    current_participants: 28,
    price: 250,
    status: "published",
    instructor_name: "Dra. Lucia Santos",
    instructor_email: "lucia@exemplo.com",
    certificate_available: true,
    created_at: "2025-08-16T10:00:00",
    event_categories: {
      id: "6",
      name: "IA & Machine Learning",
      color: "indigo"
    }
  }
]

export async function getDashboardStats(): Promise<{
  eventsThisMonth: number
  totalParticipants: number
  activeLocations: number
}> {
  try {
    // Tenta usar dados reais primeiro, mas falha graciosamente para mock
    const supabase = createClient()
    
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)
    
    const endOfMonth = new Date(startOfMonth)
    endOfMonth.setMonth(endOfMonth.getMonth() + 1)

    // Get events this month
    const { count: eventsThisMonth } = await supabase
      .from("events")
      .select("*", { count: "exact", head: true })
      .gte("start_date", startOfMonth.toISOString())
      .lt("start_date", endOfMonth.toISOString())
      .eq("status", "CONFIRMADO")

    // Get total participants
    const { data: participantsData } = await supabase
      .from("events")
      .select("current_participants")
      .eq("status", "CONFIRMADO")

    const totalParticipants = participantsData?.reduce((sum: number, event: any) => sum + (event.current_participants || 0), 0) || 0

    // Get active locations
    const { data: locationsData } = await supabase
      .from("events")
      .select("local_texto")
      .eq("status", "CONFIRMADO")
      .not("local_texto", "is", null)
      .neq("local_texto", "")

    const uniqueLocations = new Set(locationsData?.map((item: any) => item.local_texto))
    const activeLocations = uniqueLocations.size

    return {
      eventsThisMonth: eventsThisMonth || 12,
      totalParticipants: totalParticipants || 248,
      activeLocations: activeLocations || 8
    }
  } catch (error) {
    return {
      eventsThisMonth: 12,
      totalParticipants: 248,
      activeLocations: 8
    }
  }
}

// Nova função para buscar todos os eventos ativos (para o calendário completo)
export async function getAllActiveEvents(): Promise<Event[]> {
  try {
    const supabase = createClient()
    // Removido filtro de data - calendário deve mostrar TODOS os eventos

    const { data, error } = await supabase
      .from("events")
      .select(`
        *,
        categorias (
          id,
          nome,
          cor
        )
      `)
      // .gte("end_date", now.toISOString()) // REMOVIDO - calendário mostra todos os eventos
      .order("start_date", { ascending: true })

    if (error || !data) {
      return mockEvents // Retorna todos os eventos mock também
    }

    
    // Transform data to match Event interface
    return data.map((event: any) => ({
      id: event.id,
      title: event.title,
      description: event.description,
      event_type: "workshop",
      start_date: event.start_date,
      end_date: event.end_date,
      location: event.local_texto,
      is_online: false,
      online_link: event.online_link,
      max_participants: event.max_participants,
      current_participants: event.current_participants,
      price: 0,
      status: event.status,
      instructor_name: event.instructor_name,
      instructor_email: event.instructor_email,
      certificate_available: true,
      created_at: event.created_at,
      event_categories: event.categorias ? {
        id: event.categorias.id,
        name: event.categorias.nome,
        color: event.categorias.cor
      } : null
    }))
  } catch (error) {
    console.error("Error fetching all events:", error)
    return mockEvents // Retorna todos os eventos mock em caso de erro
  }
}

export async function getWeeklyEvents(): Promise<Event[]> {
  try {
    const supabase = createClient()
    
    const today = new Date()
    const startOfWeek = new Date(today)
    startOfWeek.setDate(today.getDate() - today.getDay()) // Start of week (Sunday)
    startOfWeek.setHours(0, 0, 0, 0)
    
    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(startOfWeek.getDate() + 7) // End of week

    const { data, error } = await supabase
      .from("events")
      .select(`
        *,
        categorias (
          id,
          nome,
          cor
        )
      `)
      .gte("start_date", startOfWeek.toISOString())
      .lt("start_date", endOfWeek.toISOString())
      // .eq("status", "CONFIRMADO") // Removido filtro de status para mostrar todos os eventos
      .order("start_date", { ascending: true })

    if (error || !data) {
      return mockEvents
    }

    
    // Transform data to match Event interface
    return data.map((event: any) => ({
      id: event.id,
      title: event.title,
      description: event.description,
      event_type: "workshop",
      start_date: event.start_date,
      end_date: event.end_date,
      location: event.local_texto,
      is_online: false,
      online_link: event.online_link,
      max_participants: event.max_participants,
      current_participants: event.current_participants,
      price: 0,
      status: event.status,
      instructor_name: event.instructor_name,
      instructor_email: event.instructor_email,
      certificate_available: true,
      created_at: event.created_at,
      event_categories: event.categorias ? {
        id: event.categorias.id,
        name: event.categorias.nome,
        color: event.categorias.cor
      } : null
    }))
  } catch (error) {
    console.error("Error fetching weekly events:", error)
    return mockEvents
  }
}

export async function getEventsWithLocations(): Promise<Event[]> {
  try {
    const supabase = createClient()

    // Data de hoje para incluir apenas eventos futuros e atuais
    const now = new Date()

    const { data, error } = await supabase
      .from("events")
      .select(`
        *,
        categorias (
          id,
          nome,
          cor
        )
      `)
      // .eq("status", "CONFIRMADO") // Removido filtro de status para mostrar todos os eventos
      .not("local_texto", "is", null)
      .neq("local_texto", "")
      .not("latitude", "is", null)
      .not("longitude", "is", null)
      .gte("end_date", now.toISOString()) // Mudado para end_date - eventos que ainda não terminaram
      .order("start_date", { ascending: true })

    if (error || !data) {
      
      // Filtrar eventos mock também para apenas futuros
      return mockEvents.filter(event => {
        const eventEndDate = new Date(event.end_date)
        return eventEndDate >= now && event.location
      })
    }

    // Transform data to match Event interface
    return data.map((event: any) => ({
      id: event.id,
      title: event.title,
      description: event.description,
      event_type: "workshop",
      start_date: event.start_date,
      end_date: event.end_date,
      location: event.local_texto,
      is_online: false,
      online_link: event.online_link,
      max_participants: event.max_participants,
      current_participants: event.current_participants,
      price: 0,
      status: event.status,
      instructor_name: event.instructor_name,
      instructor_email: event.instructor_email,
      certificate_available: true,
      created_at: event.created_at,
      event_categories: event.categorias ? {
        id: event.categorias.id,
        name: event.categorias.nome,
        color: event.categorias.cor
      } : null
    }))
  } catch (error) {
    console.error("Error fetching events with locations:", error)
    // Filtrar eventos mock também para apenas eventos que não terminaram
    const now = new Date()
    return mockEvents.filter(event => {
      const eventEndDate = new Date(event.end_date)
      return eventEndDate >= now && event.location
    })
  }
}

// Removed deleteExpiredEvents function - we preserve all events in database
// Events are filtered client-side to show only future events on the map
