import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// Função para formatar data para ICS
function formatDateForICS(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
}

// Função para escapar texto para ICS
function escapeICSText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '')
}

// Função principal para gerar ICS
async function generateICSContent() {
  const supabase = await createClient()
  const now = new Date().toISOString()

  // Buscar apenas eventos futuros
  const { data: events, error } = await supabase
    .from('events')
    .select(`
      *,
      category:categorias (
        id,
        nome,
        cor,
        icone
      )
    `)
    .gte('start_date', now)
    .order('start_date', { ascending: true })

  if (error) {
    console.error('Erro ao buscar eventos para exportação:', error)
    throw new Error('Erro ao buscar eventos')
  }

  // Gerar conteúdo ICS
  let icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SECTI//Eventos SECTI//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Eventos SECTI',
    'X-WR-CALDESC:Calendário de eventos da SECTI'
  ]

  events.forEach((event: any) => {
    const startDate = new Date(event.start_date)
    const endDate = new Date(event.end_date)
    
    // Ajustar horários se fornecidos
    if (event.hora_inicio) {
      const [hours, minutes] = event.hora_inicio.split(':')
      startDate.setHours(parseInt(hours), parseInt(minutes))
    }
    
    if (event.hora_fim) {
      const [hours, minutes] = event.hora_fim.split(':')
      endDate.setHours(parseInt(hours), parseInt(minutes))
    }

    // Construir localização
    let location = ''
    if (event.local_texto) {
      location = event.local_texto
    }
    if (event.cidade) {
      location = location ? `${location}, ${event.cidade}` : event.cidade
    }

    // Construir descrição
    let description = ''
    if (event.description) {
      description += event.description
    }
    if (event.category?.nome) {
      description += `\\n\\nCategoria: ${event.category.nome}`
    }
    if (event.event_type) {
      description += `\\n\\nTipo: ${event.event_type}`
    }
    if (event.turno) {
      description += `\\n\\nTurno: ${event.turno}`
    }

    icsContent.push(
      'BEGIN:VEVENT',
      `UID:${event.id}@secti.eventos`,
      `DTSTART:${formatDateForICS(startDate)}`,
      `DTEND:${formatDateForICS(endDate)}`,
      `SUMMARY:${escapeICSText(event.title)}`,
      `DESCRIPTION:${escapeICSText(description)}`,
      location ? `LOCATION:${escapeICSText(location)}` : '',
      `STATUS:${event.status === 'CONFIRMADO' ? 'CONFIRMED' : 'TENTATIVE'}`,
      `CREATED:${formatDateForICS(new Date(event.created_at))}`,
      `LAST-MODIFIED:${formatDateForICS(new Date(event.updated_at || event.created_at))}`,
      'END:VEVENT'
    )
  })

  icsContent.push('END:VCALENDAR')

  // Filtrar linhas vazias
  return icsContent.filter(line => line !== '').join('\r\n')
}

// GET /api/calendar/export/ics - Exportar calendário em formato ICS
export async function GET(request: NextRequest) {
  try {
    const finalContent = await generateICSContent()

    // Retornar arquivo ICS
    return new NextResponse(finalContent, {
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': 'attachment; filename="eventos-secti.ics"',
        'Cache-Control': 'no-cache'
      }
    })

  } catch (error) {
    console.error('Erro na exportação ICS:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// POST /api/calendar/export/ics - Exportar calendário em formato ICS (mesmo comportamento)
export async function POST(request: NextRequest) {
  try {
    const finalContent = await generateICSContent()

    // Retornar arquivo ICS
    return new NextResponse(finalContent, {
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': 'attachment; filename="eventos-secti.ics"',
        'Cache-Control': 'no-cache'
      }
    })

  } catch (error) {
    console.error('Erro na exportação ICS:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
