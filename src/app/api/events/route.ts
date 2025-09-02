import { NextRequest, NextResponse } from "next/server"
import { createClient, executeWithRetry } from "@/lib/supabase/server"

// GET /api/events - Listar eventos com filtros
export async function GET(request: NextRequest) {
  console.log('API: Starting events fetch...')
  
  try {
    const { searchParams } = new URL(request.url)
    console.log('API: Query params:', Object.fromEntries(searchParams.entries()))
    
    // Extrair filtros dos query params
    const filters = {
      search: searchParams.get('search') || undefined,
      category: searchParams.get('category') || undefined,
      event_type: searchParams.get('event_type') || undefined,
      status: searchParams.get('status') || undefined,
      turno: searchParams.get('turno') || undefined,
      cidade: searchParams.get('cidade') || undefined,
      date_from: searchParams.get('date_from') || undefined,
      date_to: searchParams.get('date_to') || undefined,
      price_min: searchParams.get('price_min') ? Number(searchParams.get('price_min')) : undefined,
      price_max: searchParams.get('price_max') ? Number(searchParams.get('price_max')) : undefined,
      is_online: searchParams.get('is_online') ? searchParams.get('is_online') === 'true' : undefined,
      has_certificate: searchParams.get('has_certificate') ? searchParams.get('has_certificate') === 'true' : undefined,
    }

    console.log('API: Filters extracted:', filters)

    const supabase = await createClient()
    console.log('API: Supabase client created')

    // Executar query com retry
    const result = await executeWithRetry(async () => {
      // Consulta com categorias incluídas
      let query = supabase
        .from("events")
        .select(`
          id,
          title,
          description,
          event_type,
          category_id,
          start_date,
          end_date,
          hora_inicio,
          hora_fim,
          turno,
          cidade,
          local_texto,
          is_online,
          online_link,
          max_participants,
          current_participants,
          price,
          status,
          instructor_name,
          instructor_email,
          certificate_available,
          notas,
          latitude,
          longitude,
          created_at,
          updated_at,
          category:categorias(
            id,
            nome,
            cor,
            icone
          )
        `)

      console.log('API: Base query created')

      // Aplicar filtros simples primeiro
      if (filters.search) {
        console.log('API: Applying search filter:', filters.search)
        query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%,nome_popular.ilike.%${filters.search}%`)
      }

      if (filters.status && filters.status !== 'all') {
        console.log('API: Applying status filter:', filters.status)
        query = query.eq("status", filters.status)
      }

      if (filters.category && filters.category !== 'all') {
        console.log('API: Applying category filter:', filters.category)
        query = query.eq("category_id", filters.category)
      }

      if (filters.turno && filters.turno !== 'all') {
        console.log('API: Applying turno filter:', filters.turno)
        query = query.eq("turno", filters.turno)
      }

      if (filters.cidade) {
        console.log('API: Applying cidade filter:', filters.cidade)
        query = query.eq("cidade", filters.cidade)
      }

      if (filters.date_from) {
        console.log('API: Applying date_from filter:', filters.date_from)
        query = query.gte("start_date", filters.date_from)
      }

      if (filters.date_to) {
        console.log('API: Applying date_to filter:', filters.date_to)
        query = query.lte("start_date", filters.date_to)
      }

      if (filters.is_online !== undefined) {
        console.log('API: Applying is_online filter:', filters.is_online)
        query = query.eq("is_online", filters.is_online)
      }

      if (filters.has_certificate !== undefined) {
        console.log('API: Applying has_certificate filter:', filters.has_certificate)
        query = query.eq("certificate_available", filters.has_certificate)
      }

      // Não aplicar ordenação por padrão - deixar o frontend controlar
      // query = query.order("start_date", { ascending: false })

      console.log('API: Executing query...')
      const { data, error } = await query

      if (error) {
        console.error('API: Query error:', error)
        throw new Error(`Database error: ${error.message}`)
      }

      return data
    })

    console.log('API: Query successful. Results:', result?.length || 0)
    console.log('API: Sample result with category:', result?.[0] ? {
      id: result[0].id,
      title: result[0].title,
      category_id: result[0].category_id,
      category: result[0].category
    } : 'No results')

    return NextResponse.json({
      success: true,
      data: result || [],
      total: result?.length || 0
    })

  } catch (error) {
    console.error('API: Catch block error:', error)
    
    return NextResponse.json(
      { success: false, error: `Internal error: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    )
  }
}

// POST /api/events - Criar novo evento
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('API: POST - Data received:', body)
    
    const supabase = await createClient()

    // Preparar dados básicos
    const eventData = {
      title: body.title,
      description: body.description || null,
      event_type: (body.event_type || 'CAPACITACAO').toUpperCase(),
      category_id: body.category_id && body.category_id !== '' ? body.category_id : null,
      start_date: body.start_date,
      end_date: body.end_date,
      hora_inicio: body.hora_inicio || null,
      hora_fim: body.hora_fim || null,
      turno: body.turno || 'MANHÃ',
      cidade: body.cidade || 'São Luís',
      local_texto: body.local_texto || body.location || null,
      is_online: body.is_online || false,
      online_link: body.online_link || null,
      max_participants: body.max_participants || 50,
      current_participants: 0,
      price: body.price || 0,
      status: body.status || 'PENDENTE',
      instructor_name: body.instructor_name || null,
      instructor_email: body.instructor_email || null,
      certificate_available: body.certificate_available || false,
      latitude: body.latitude || null,
      longitude: body.longitude || null,
      notas: body.notas || null
    }

    console.log('API: Event data prepared:', eventData)

    // Inserir evento
    const { data: eventCreated, error: eventError } = await supabase
      .from("events")
      .insert(eventData)
      .select()
      .single()

    if (eventError) {
      console.error('API: Insert error:', eventError)
      return NextResponse.json(
        { success: false, error: "Erro ao criar evento: " + eventError.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: eventCreated,
      message: "Evento criado com sucesso"
    }, { status: 201 })

  } catch (error) {
    console.error('API: POST error:', error)
    
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor: " + (error instanceof Error ? error.message : 'Erro desconhecido') },
      { status: 500 }
    )
  }
}
