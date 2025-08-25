import { createClient as createServerClient } from "@/lib/supabase/server"
import { createClient as createBrowserClient } from "@/lib/supabase/client"
import { isSupabaseConfigured as isServerConfigured } from "@/lib/supabase/server"
import { isSupabaseConfigured as isClientConfigured } from "@/lib/supabase/client"

// Helper to determine if we're on the server or client
function getSupabaseClient() {
  if (typeof window === 'undefined') {
    // Server-side
    return { 
      createClient: createServerClient, 
      isConfigured: isServerConfigured 
    }
  } else {
    // Client-side
    return { 
      createClient: () => createBrowserClient(), 
      isConfigured: isClientConfigured 
    }
  }
}

export interface Event {
  id: string
  title: string
  nome_popular?: string | null
  description: string | null
  event_type: string
  start_date: string
  end_date: string
  turno?: 'MANHA' | 'TARDE' | 'NOITE' | null
  cidade?: string | null
  location: string | null
  local_texto?: string | null
  is_online: boolean
  online_link: string | null
  max_participants: number | null
  current_participants: number
  price: number
  status: string
  instructor_name: string | null
  instructor_email: string | null
  certificate_available: boolean
  notas?: string | null
  created_at: string
  latitude?: number | null
  longitude?: number | null
  category?: {
    id: string
    nome: string
    cor: string
    icone?: string
  } | null
}

export interface EventStats {
  total_events: number
  published_events: number
  confirmed_events: number
  pending_events: number
  total_participants: number
  upcoming_events: number
}

export interface SearchFilters {
  search?: string
  category?: string
  event_type?: string
  status?: string
  turno?: 'MANHA' | 'TARDE' | 'NOITE'
  cidade?: string
  date_from?: string
  date_to?: string
  price_min?: number
  price_max?: number
  is_online?: boolean
  has_certificate?: boolean
}

// Mock data when Supabase is not configured
const mockEvents: Event[] = [
  {
    id: "1",
    title: "Curso de React Avançado",
    nome_popular: "React Avançado",
    description: "Aprenda React com hooks, context e performance",
    event_type: "workshop",
    start_date: "2024-02-15T09:00:00",
    end_date: "2024-02-15T17:00:00",
    turno: "MANHA",
    cidade: "São Paulo",
    location: "Laboratório de Informática 1",
    local_texto: "Lab 1 - Prédio Principal",
    is_online: false,
    online_link: null,
    max_participants: 30,
    current_participants: 15,
    price: 200,
    status: "CONFIRMADO",
    instructor_name: "João Silva",
    instructor_email: "joao@exemplo.com",
    certificate_available: true,
    notas: "Trazer notebook próprio",
    created_at: "2024-01-10T10:00:00",
    category: {
      id: "1",
      nome: "Programação",
      cor: "blue"
    }
  },
  {
    id: "2", 
    title: "Seminário de IA na Educação",
    nome_popular: "IA Educação",
    description: "Como a inteligência artificial está transformando o ensino",
    event_type: "seminar",
    start_date: "2024-02-20T14:00:00",
    end_date: "2024-02-20T18:00:00",
    turno: "TARDE",
    cidade: "Rio de Janeiro",
    location: null,
    local_texto: "Auditório Virtual",
    is_online: true,
    online_link: "https://meet.google.com/abc-defg-hij",
    max_participants: 100,
    current_participants: 45,
    price: 0,
    status: "CONFIRMADO",
    instructor_name: "Maria Santos",
    instructor_email: "maria@exemplo.com",
    certificate_available: true,
    notas: "Evento gratuito",
    created_at: "2024-01-15T14:00:00",
    category: {
      id: "2",
      nome: "Tecnologia",
      cor: "green"
    }
  }
]

const mockStats: EventStats = {
  total_events: 12,
  published_events: 8,
  confirmed_events: 8,
  pending_events: 2,
  total_participants: 156,
  upcoming_events: 5
}

export async function getEvents(): Promise<Event[]> {
  const { createClient, isConfigured } = getSupabaseClient()
  
  if (!isConfigured) {
    console.log("Using mock events data")
    return mockEvents
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("events")
    .select(`
      *,
      event_categories (
        id,
        name,
        color
      )
    `)
    .order("start_date", { ascending: true })

  if (error) {
    console.log("Database not setup yet, using mock events data. Error:", error.message)
    return mockEvents // Fallback to mock data
  }

  return data || []
}

export async function getEventStats(): Promise<EventStats> {
  const { createClient, isConfigured } = getSupabaseClient()
  
  if (!isConfigured) {
    console.log("Using mock stats data")
    return mockStats
  }

  const supabase = await createClient()

  try {
    // Get confirmed events count
    const { count: confirmedEvents } = await supabase
      .from("events")
      .select("*", { count: "exact", head: true })
      .eq("status", "CONFIRMADO")

    // Get pending events count
    const { count: pendingEvents } = await supabase
      .from("events")
      .select("*", { count: "exact", head: true })
      .eq("status", "PENDENTE")

    // Get total events count
    const { count: totalEvents } = await supabase.from("events").select("*", { count: "exact", head: true })

    // Get published events count
    const { count: publishedEvents } = await supabase
      .from("events")
      .select("*", { count: "exact", head: true })
      .in("status", ["published", "CONFIRMADO"])

    // Get upcoming events count (events that haven't started yet)
    const { count: upcomingEvents } = await supabase
      .from("events")
      .select("*", { count: "exact", head: true })
      .gte("start_date", new Date().toISOString())
      .in("status", ["published", "CONFIRMADO"])

    // Get total participants
    const { data: participantsData } = await supabase.from("events").select("current_participants")

    const totalParticipants = participantsData?.reduce((sum: number, event: any) => sum + (event.current_participants || 0), 0) || 0

    return {
      total_events: totalEvents || 0,
      published_events: publishedEvents || 0,
      confirmed_events: confirmedEvents || 0,
      pending_events: pendingEvents || 0,
      total_participants: totalParticipants,
      upcoming_events: upcomingEvents || 0,
    }
  } catch (error) {
    console.log("Database not setup yet, using mock stats data. Error:", error)
    return mockStats // Fallback to mock data
  }
}

export async function getRecentEvents(limit = 5): Promise<Event[]> {
  const { createClient, isConfigured } = getSupabaseClient()
  
  if (!isConfigured) {
    console.log("Using mock recent events data")
    return mockEvents.slice(0, limit)
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("events")
    .select(`
      *,
      event_categories (
        id,
        name,
        color
      )
    `)
    .in("status", ["published", "CONFIRMADO"])
    .gte("start_date", new Date().toISOString())
    .order("start_date", { ascending: true })
    .limit(limit)

  if (error) {
    console.error("Error fetching recent events:", error)
    return mockEvents.slice(0, limit)
  }

  return data || []
}

export async function searchEvents(filters: SearchFilters = {}): Promise<Event[]> {
  const { createClient, isConfigured } = getSupabaseClient()
  
  if (!isConfigured) {
    console.log("Using mock search results")
    let filteredEvents = [...mockEvents]
    
    if (filters.search) {
      filteredEvents = filteredEvents.filter(event => 
        event.title.toLowerCase().includes(filters.search!.toLowerCase()) ||
        event.description?.toLowerCase().includes(filters.search!.toLowerCase())
      )
    }
    
    return filteredEvents
  }

  const supabase = await createClient()

  let query = supabase.from("events").select(`
      *,
      event_categories (
        id,
        name,
        color
      )
    `)

  // Text search in title and description
  if (filters.search) {
    query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`)
  }

  // Category filter
  if (filters.category) {
    query = query.eq("category_id", filters.category)
  }

  // Event type filter
  if (filters.event_type) {
    query = query.eq("event_type", filters.event_type)
  }

  // Status filter
  if (filters.status) {
    query = query.eq("status", filters.status)
  }

  // Date range filter
  if (filters.date_from) {
    query = query.gte("start_date", filters.date_from)
  }
  if (filters.date_to) {
    query = query.lte("start_date", filters.date_to)
  }

  // Price range filter
  if (filters.price_min !== undefined) {
    query = query.gte("price", filters.price_min)
  }
  if (filters.price_max !== undefined) {
    query = query.lte("price", filters.price_max)
  }

  // Online/offline filter
  if (filters.is_online !== undefined) {
    query = query.eq("is_online", filters.is_online)
  }

  // Certificate filter
  if (filters.has_certificate !== undefined) {
    query = query.eq("certificate_available", filters.has_certificate)
  }

  // Order by start date
  query = query.order("start_date", { ascending: true })

  const { data, error } = await query

  if (error) {
    console.error("Error searching events:", error)
    return mockEvents
  }

  return data || []
}

export async function getFilterOptions() {
  const { createClient, isConfigured } = getSupabaseClient()
  
  if (!isConfigured) {
    console.log("Using mock filter options")
    return {
      categories: [
        { id: "1", name: "Programação", color: "blue" },
        { id: "2", name: "Tecnologia", color: "green" }
      ],
      eventTypes: ["workshop", "seminar", "course"],
      priceRange: { min: 0, max: 500 }
    }
  }

  const supabase = await createClient()

  try {
    // Get categories
    const { data: categories } = await supabase.from("event_categories").select("id, name, color").order("name")

    // Get unique event types
    const { data: eventTypes } = await supabase.from("events").select("event_type").order("event_type")

    // Get price range
    const { data: priceRange } = await supabase.from("events").select("price").order("price")

    const uniqueEventTypes = [...new Set(eventTypes?.map((item: any) => item.event_type) || [])]
    const prices = priceRange?.map((item: any) => item.price) || []
    const minPrice = prices.length > 0 ? Math.min(...prices) : 0
    const maxPrice = prices.length > 0 ? Math.max(...prices) : 1000

    return {
      categories: categories || [],
      eventTypes: uniqueEventTypes,
      priceRange: { min: minPrice, max: maxPrice },
    }
  } catch (error) {
    console.error("Error fetching filter options:", error)
    return {
      categories: [],
      eventTypes: [],
      priceRange: { min: 0, max: 1000 }
    }
  }
}

export async function getDashboardStats(): Promise<{
  eventsThisMonth: number
  totalParticipants: number
  activeLocations: number
}> {
  const { createClient, isConfigured } = getSupabaseClient()
  
  if (!isConfigured) {
    console.log("Using mock dashboard stats")
    return {
      eventsThisMonth: 12,
      totalParticipants: 248,
      activeLocations: 8
    }
  }

  const supabase = await createClient()

  try {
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
      .in("status", ["published", "CONFIRMADO"])

    // Get total participants
    const { data: participantsData } = await supabase
      .from("events")
      .select("current_participants")
      .in("status", ["published", "CONFIRMADO"])

    const totalParticipants = participantsData?.reduce((sum: number, event: any) => sum + (event.current_participants || 0), 0) || 0

    // Get active locations (unique non-null locations)
    const { data: locationsData } = await supabase
      .from("events")
      .select("location, local_texto")
      .in("status", ["published", "CONFIRMADO"])
      .or("location.not.is.null,local_texto.not.is.null")

    const uniqueLocations = new Set()
    locationsData?.forEach((item: any) => {
      if (item.location) uniqueLocations.add(item.location)
      if (item.local_texto) uniqueLocations.add(item.local_texto)
    })
    const activeLocations = uniqueLocations.size

    return {
      eventsThisMonth: eventsThisMonth || 0,
      totalParticipants,
      activeLocations
    }
  } catch (error) {
    console.log("Database not setup yet, using mock dashboard stats. Error:", error)
    return {
      eventsThisMonth: 12,
      totalParticipants: 248,
      activeLocations: 8
    }
  }
}

export async function getWeeklyEvents(): Promise<Event[]> {
  const { createClient, isConfigured } = getSupabaseClient()
  
  if (!isConfigured) {
    console.log("Using mock weekly events")
    return mockEvents
  }

  const supabase = await createClient()

  try {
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
        event_categories (
          id,
          name,
          color
        )
      `)
      .gte("start_date", startOfWeek.toISOString())
      .lt("start_date", endOfWeek.toISOString())
      .in("status", ["published", "CONFIRMADO"])
      .order("start_date", { ascending: true })

    if (error) {
      console.error("Error fetching weekly events:", error)
      return mockEvents
    }

    return data || []
  } catch (error) {
    console.error("Error fetching weekly events:", error)
    return mockEvents
  }
}

export async function getEventsWithLocations(): Promise<Event[]> {
  const { createClient, isConfigured } = getSupabaseClient()
  
  if (!isConfigured) {
    console.log("Using mock events with locations")
    return mockEvents.filter(event => event.location)
  }

  const supabase = await createClient()

  try {
    const { data, error } = await supabase
      .from("events")
      .select(`
        *,
        event_categories (
          id,
          name,
          color
        )
      `)
      .in("status", ["published", "CONFIRMADO"])
      .eq("is_online", false)
      .or("location.not.is.null,local_texto.not.is.null")
      .order("start_date", { ascending: true })

    if (error) {
      console.error("Error fetching events with locations:", error)
      return mockEvents.filter(event => event.location)
    }

    return data || []
  } catch (error) {
    console.error("Error fetching events with locations:", error)
    return mockEvents.filter(event => event.location)
  }
}

export async function deleteExpiredEvents(): Promise<{ deleted: number, error?: string }> {
  const { createClient, isConfigured } = getSupabaseClient()
  
  if (!isConfigured) {
    console.log("Mock mode: Would delete expired events")
    return { deleted: 0 }
  }

  const supabase = await createClient()

  try {
    const now = new Date().toISOString()
    
    // Primeiro, busca os eventos expirados para contar
    const { data: expiredEvents, error: fetchError } = await supabase
      .from("events")
      .select("id, title, start_date")
      .lt("start_date", now)

    if (fetchError) {
      console.error("Error fetching expired events:", fetchError)
      return { deleted: 0, error: fetchError.message }
    }

    const expiredCount = expiredEvents?.length || 0

    if (expiredCount > 0) {
      // Deleta os eventos expirados
      const { error: deleteError } = await supabase
        .from("events")
        .delete()
        .lt("start_date", now)

      if (deleteError) {
        console.error("Error deleting expired events:", deleteError)
        return { deleted: 0, error: deleteError.message }
      }

      console.log(`Deleted ${expiredCount} expired events`)
    }

    return { deleted: expiredCount }
  } catch (error) {
    console.error("Error in deleteExpiredEvents:", error)
    return { deleted: 0, error: "Unknown error" }
  }
}

export async function getFutureEventsWithLocations(): Promise<Event[]> {
  const { createClient, isConfigured } = getSupabaseClient()
  
  if (!isConfigured) {
    console.log("Using mock future events with locations")
    const now = new Date()
    return mockEvents.filter(event => {
      const eventDate = new Date(event.start_date)
      return event.location && eventDate > now
    })
  }

  const supabase = await createClient()

  try {
    const now = new Date().toISOString()
    
    const { data, error } = await supabase
      .from("events")
      .select(`
        *,
        event_categories (
          id,
          name,
          color
        )
      `)
      .in("status", ["published", "CONFIRMADO"])
      .eq("is_online", false)
      .or("location.not.is.null,local_texto.not.is.null")
      .gte("start_date", now)
      .order("start_date", { ascending: true })

    if (error) {
      console.error("Error fetching future events with locations:", error)
      const now = new Date()
      return mockEvents.filter(event => {
        const eventDate = new Date(event.start_date)
        return event.location && eventDate > now
      })
    }

    return data || []
  } catch (error) {
    console.error("Error fetching future events with locations:", error)
    const now = new Date()
    return mockEvents.filter(event => {
      const eventDate = new Date(event.start_date)
      return event.location && eventDate > now
    })
  }
}
