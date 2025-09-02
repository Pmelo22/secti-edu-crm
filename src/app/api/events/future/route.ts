import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// GET /api/events/future - Buscar apenas eventos futuros
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const now = new Date().toISOString()

    const { data: events, error } = await supabase
      .from('events')
      .select(`
        *,
        category:categorias (
          id,
          nome,
          cor,
          icone
        ),
        event_equipe (
          equipe_id,
          papel,
          created_at,
          equipe (
            id,
            nome,
            funcao,
            email,
            telefone,
            avatar_url
          )
        )
      `)
      .gte('start_date', now) // Apenas eventos com data de início no futuro
      .order('start_date', { ascending: true })

    if (error) {
      console.error('Erro ao buscar eventos futuros:', error)
      return NextResponse.json(
        { success: false, error: 'Erro ao buscar eventos futuros' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: events,
      count: events.length
    })

  } catch (error) {
    console.error('Erro na API de eventos futuros:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
