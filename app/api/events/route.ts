import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { eventSchema, searchFiltersSchema } from "@/lib/validations/schemas"
import { logEventCreate, logEventUpdate, getClientIP, getUserAgent } from "@/lib/audit/logger"
import { z } from "zod"

// GET /api/events - Listar eventos com filtros
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Extrair filtros dos query params
    const filters = {
      search: searchParams.get('search') || undefined,
      category: searchParams.get('category') || undefined,
      event_type: searchParams.get('event_type') || undefined,
      status: searchParams.get('status') || undefined,
      turno: searchParams.get('turno') as 'MANHA' | 'TARDE' | 'NOITE' || undefined,
      cidade: searchParams.get('cidade') || undefined,
      responsavel: searchParams.get('responsavel') || undefined,
      date_from: searchParams.get('date_from') || undefined,
      date_to: searchParams.get('date_to') || undefined,
      price_min: searchParams.get('price_min') ? Number(searchParams.get('price_min')) : undefined,
      price_max: searchParams.get('price_max') ? Number(searchParams.get('price_max')) : undefined,
      is_online: searchParams.get('is_online') ? searchParams.get('is_online') === 'true' : undefined,
      has_certificate: searchParams.get('has_certificate') ? searchParams.get('has_certificate') === 'true' : undefined,
    }

    // Validar filtros
    const validatedFilters = searchFiltersSchema.parse(filters)

    const supabase = await createClient()

    let query = supabase
      .from("educational_events")
      .select(`
        *,
        event_categories (
          id,
          name,
          color
        ),
        event_equipe (
          equipe_id,
          papel,
          equipe (
            id,
            nome,
            funcao,
            avatar_url
          )
        )
      `)

    // Aplicar filtros
    if (validatedFilters.search) {
      query = query.or(`title.ilike.%${validatedFilters.search}%,description.ilike.%${validatedFilters.search}%,nome_popular.ilike.%${validatedFilters.search}%`)
    }

    if (validatedFilters.category) {
      query = query.eq("category_id", validatedFilters.category)
    }

    if (validatedFilters.event_type) {
      query = query.eq("event_type", validatedFilters.event_type)
    }

    if (validatedFilters.status) {
      query = query.eq("status", validatedFilters.status)
    }

    if (validatedFilters.turno) {
      query = query.eq("turno", validatedFilters.turno)
    }

    if (validatedFilters.cidade) {
      query = query.eq("cidade", validatedFilters.cidade)
    }

    if (validatedFilters.date_from) {
      query = query.gte("start_date", validatedFilters.date_from)
    }

    if (validatedFilters.date_to) {
      query = query.lte("start_date", validatedFilters.date_to)
    }

    if (validatedFilters.price_min !== undefined) {
      query = query.gte("price", validatedFilters.price_min)
    }

    if (validatedFilters.price_max !== undefined) {
      query = query.lte("price", validatedFilters.price_max)
    }

    if (validatedFilters.is_online !== undefined) {
      query = query.eq("is_online", validatedFilters.is_online)
    }

    if (validatedFilters.has_certificate !== undefined) {
      query = query.eq("certificate_available", validatedFilters.has_certificate)
    }

    // Filtro por responsável (equipe)
    if (validatedFilters.responsavel) {
      const { data: eventIds } = await supabase
        .from("event_equipe")
        .select("event_id")
        .eq("equipe_id", validatedFilters.responsavel)

      if (eventIds && eventIds.length > 0) {
        query = query.in("id", eventIds.map((item: any) => item.event_id))
      } else {
        // Se não há eventos para este responsável, retornar array vazio
        return NextResponse.json({
          success: true,
          data: [],
          total: 0
        })
      }
    }

    query = query.order("start_date", { ascending: true })

    const { data, error } = await query

    if (error) {
      console.error("Erro ao buscar eventos:", error)
      return NextResponse.json(
        { success: false, error: "Erro ao buscar eventos" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: data || [],
      total: data?.length || 0
    })

  } catch (error) {
    console.error("Erro na API de eventos:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Parâmetros inválidos", details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}

// POST /api/events - Criar novo evento
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    console.log("Dados recebidos:", body)
    
    // Validar dados de entrada
    const validatedData = eventSchema.parse(body)

    console.log("Dados validados:", validatedData)

    // Por enquanto, simular criação bem-sucedida
    const mockEvent = {
      id: Math.random().toString(36).substr(2, 9),
      ...validatedData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    console.log("Evento simulado criado:", mockEvent)

    return NextResponse.json({
      success: true,
      data: mockEvent,
      message: "Evento criado com sucesso"
    }, { status: 201 })

  } catch (error) {
    console.error("Erro na criação de evento:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Dados inválidos", details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
