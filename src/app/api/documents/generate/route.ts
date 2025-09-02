import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { format, events, charts, stats, selectionMode, dateRange } = body

    if (!format || !events || events.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Dados insuficientes para gerar o documento' },
        { status: 400 }
      )
    }

    // Gerar timestamp para nome do arquivo
    const timestamp = new Date().toISOString().split('T')[0]
    let filename = ''
    let content = null

    switch (format) {
      case 'csv':
        // Gerar CSV
        const csvHeaders = [
          'ID',
          'Título',
          'Data Início',
          'Data Fim',
          'Cidade',
          'Status',
          'Participantes',
          'Descrição'
        ]
        
        const csvRows = events.map((event: any) => [
          event.id,
          event.title,
          event.start_date,
          event.end_date,
          event.cidade || '',
          event.status,
          event.current_participants || 0,
          (event.description || '').replace(/"/g, '""').replace(/\n/g, ' ')
        ])

        const csvContent = [
          csvHeaders.join(','),
          ...csvRows.map((row: any[]) => 
            row.map(field => `"${field}"`).join(',')
          )
        ].join('\n')

        filename = `eventos-${timestamp}.csv`
        
        return new NextResponse(csvContent, {
          headers: {
            'Content-Type': 'text/csv',
            'Content-Disposition': `attachment; filename="${filename}"`,
          },
        })

      case 'pdf':
        // Para PDF, vamos retornar os dados estruturados para o frontend gerar
        const pdfData = {
          title: 'Relatório de Eventos',
          generatedAt: new Date().toISOString(),
          stats: {
            totalEventos: events.length,
            selectionMode: selectionMode === 'manual' ? 'Seleção Manual' : 'Por Período',
            dateRange: dateRange ? `${dateRange.from} até ${dateRange.to}` : 'N/A',
            chartsIncluded: charts.length
          },
          events: events.map((event: any) => ({
            title: event.title,
            date: new Date(event.start_date).toLocaleDateString('pt-BR'),
            city: event.cidade || 'N/A',
            status: event.status,
            participants: event.current_participants || 0,
            description: event.description || 'Sem descrição'
          })),
          charts: charts.map((chartType: string) => {
            const chartLabels = {
              'bar-events-month': 'Gráfico de Barras - Eventos por Mês',
              'pie-events-status': 'Gráfico de Pizza - Status dos Eventos',
              'bar-participants': 'Gráfico de Barras - Participantes',
              'pie-events-city': 'Gráfico de Pizza - Eventos por Cidade'
            }
            return chartLabels[chartType as keyof typeof chartLabels] || chartType
          })
        }

        filename = `relatorio-eventos-${timestamp}.pdf`
        
        return NextResponse.json({
          success: true,
          data: pdfData,
          filename,
          type: 'pdf'
        })

      case 'powerbi':
        // Para Power BI, vamos criar um arquivo JSON com estrutura específica
        const powerbiData = {
          metadata: {
            title: 'Dashboard de Eventos',
            generatedAt: new Date().toISOString(),
            version: '1.0'
          },
          datasets: {
            events: events.map((event: any) => ({
              id: event.id,
              title: event.title,
              startDate: event.start_date,
              endDate: event.end_date,
              city: event.cidade || 'N/A',
              status: event.status,
              participants: event.current_participants || 0,
              maxParticipants: event.max_participants || null,
              eventType: event.event_type || 'N/A',
              category: event.category?.nome || 'N/A'
            })),
            statistics: stats,
            charts: charts
          },
          instructions: {
            pt: 'Importe este arquivo no Power BI Desktop e configure as visualizações conforme necessário.',
            en: 'Import this file in Power BI Desktop and configure visualizations as needed.'
          }
        }

        const powerbiContent = JSON.stringify(powerbiData, null, 2)
        filename = `dashboard-eventos-${timestamp}.json`
        
        return new NextResponse(powerbiContent, {
          headers: {
            'Content-Type': 'application/json',
            'Content-Disposition': `attachment; filename="${filename}"`,
          },
        })

      default:
        return NextResponse.json(
          { success: false, error: 'Formato não suportado' },
          { status: 400 }
        )
    }

  } catch (error) {
    console.error('Erro ao gerar documento:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
