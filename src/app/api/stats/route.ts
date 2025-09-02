import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

interface EventData {
  id: string
  title: string
  status: string
  start_date: string
  cidade: string | null
  current_participants: number
  max_participants: number | null
  price: number
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Buscar estatísticas gerais de eventos
    const { data: events, error: eventsError } = await supabase
      .from('events')
      .select('id, title, status, start_date, cidade, current_participants, max_participants, price')

    if (eventsError) {
      console.error('Erro ao buscar eventos:', eventsError)
      return NextResponse.json(
        { success: false, error: 'Erro ao buscar eventos' },
        { status: 500 }
      )
    }

    // Buscar total de participantes únicos
    const { data: participantes, error: participantesError } = await supabase
      .from('participantes')
      .select('id')

    if (participantesError) {
      console.error('Erro ao buscar participantes:', participantesError)
    }

    // Buscar total de inscrições em eventos (event_participantes)
    const { data: inscricoes, error: inscricoesError } = await supabase
      .from('event_participantes')
      .select('participante_id')

    if (inscricoesError) {
      console.error('Erro ao buscar inscrições:', inscricoesError)
    }

    // Buscar equipe total
    const { data: equipe, error: equipeError } = await supabase
      .from('equipe')
      .select('id')
      .eq('ativo', true)

    if (equipeError) {
      console.error('Erro ao buscar equipe:', equipeError)
    }

    const eventsData = events as EventData[] || []

    // Calcular estatísticas
    const totalEventos = eventsData.length
    const eventosConfirmados = eventsData.filter((e: EventData) => e.status === 'CONFIRMADO').length
    const eventosPendentes = eventsData.filter((e: EventData) => e.status === 'PENDENTE').length
    const eventosPassados = eventsData.filter((e: EventData) => new Date(e.start_date) < new Date()).length
    const eventosFuturos = eventsData.filter((e: EventData) => new Date(e.start_date) >= new Date()).length

    // Calcular participantes
    const totalParticipantes = eventsData.reduce((sum: number, event: EventData) => sum + (event.current_participants || 0), 0)
    const totalParticipantesUnicos = participantes?.length || 0
    const totalInscricoes = inscricoes?.length || 0

    // Calcular eventos ativos (futuros e confirmados/pendentes)
    const eventosAtivos = eventsData.filter((e: EventData) => {
      const eventDate = new Date(e.start_date)
      const now = new Date()
      return eventDate >= now && (e.status === 'CONFIRMADO' || e.status === 'PENDENTE')
    }).length

    // Calcular cidades atendidas
    const cidadesAtendidas = new Set(eventsData.filter((e: EventData) => e.cidade).map((e: EventData) => e.cidade)).size

    // Eventos por mês (últimos 12 meses)
    const eventosPorMes = []
    const now = new Date()
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const nextDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 1)
      
      const eventosDoMes = eventsData.filter((event: EventData) => {
        const eventDate = new Date(event.start_date)
        return eventDate >= date && eventDate < nextDate
      }).length

      eventosPorMes.push({
        mes: date.toLocaleDateString('pt-BR', { month: 'short' }),
        quantidade: eventosDoMes
      })
    }

    // Eventos por cidade (top 5)
    const eventosPorCidade: { [key: string]: number } = {}
    eventsData.forEach((event: EventData) => {
      if (event.cidade) {
        eventosPorCidade[event.cidade] = (eventosPorCidade[event.cidade] || 0) + 1
      }
    })

    const topCidades = Object.entries(eventosPorCidade)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([cidade, quantidade]) => ({ cidade, quantidade }))

    // Eventos por status
    const eventosPorStatus: { [key: string]: number } = {}
    eventsData.forEach((event: EventData) => {
      eventosPorStatus[event.status] = (eventosPorStatus[event.status] || 0) + 1
    })

    const stats = {
      totalEventos,
      eventosConfirmados,
      eventosPendentes,
      eventosPassados,
      eventosFuturos,
      eventosAtivos,
      totalParticipantes,
      totalParticipantesUnicos,
      totalInscricoes,
      cidadesAtendidas,
      totalEquipe: equipe?.length || 0,
      eventosPorMes,
      eventosPorCidade: topCidades,
      eventosPorStatus
    }

    return NextResponse.json({
      success: true,
      data: stats
    })

  } catch (error) {
    console.error('Erro ao gerar estatísticas:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
