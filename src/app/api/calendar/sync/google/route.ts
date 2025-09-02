import { NextRequest, NextResponse } from 'next/server'
import { ServerAuthService } from '@/lib/auth/server-auth-service'
import { createClient } from '@/lib/supabase/server'
import { google } from 'googleapis'

const calendar = google.calendar('v3')

export async function POST(request: NextRequest) {
  try {
    console.log('🔄 Iniciando sincronização com Google Calendar...')

    // 1. Obter usuário atual
    const currentUser = await ServerAuthService.getCurrentUser(request)
    if (!currentUser) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Usuário não autenticado',
          requiresAuth: false 
        },
        { status: 401 }
      )
    }

    console.log(`👤 Usuário encontrado: ${currentUser.nome} (${currentUser.id})`)

    // 2. Verificar se o usuário tem tokens válidos do Google Calendar
    const userWithTokens = await ServerAuthService.getUserWithValidTokens(currentUser.id)
    if (!userWithTokens?.google_access_token) {
      console.log('🔑 Usuário não possui tokens válidos do Google Calendar')
      return NextResponse.json(
        { 
          success: false, 
          error: 'Autorização necessária para Google Calendar',
          requiresAuth: true 
        },
        { status: 401 }
      )
    }

    console.log('✅ Usuário possui tokens válidos do Google Calendar')

    // 3. Configurar OAuth2 com os tokens do usuário
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    )

    oauth2Client.setCredentials({
      access_token: userWithTokens.google_access_token,
      refresh_token: userWithTokens.google_refresh_token,
    })

    // 4. Buscar eventos futuros do banco de dados
    const supabase = await createClient()
    const now = new Date().toISOString()

    console.log('📅 Buscando eventos com filtros:', {
      start_date_gte: now,
      status_in: ['CONFIRMADO', 'PENDENTE'],
      current_time: new Date().toISOString()
    })

    const { data: events, error } = await supabase
      .from('events')
      .select(`
        id,
        title,
        description,
        start_date,
        end_date,
        local_texto,
        cidade,
        status
      `)
      .gte('start_date', now)
      .in('status', ['CONFIRMADO', 'PENDENTE']) // Incluir eventos confirmados e pendentes
      .order('start_date', { ascending: true })
      .limit(1000) // Limitar a 1000 eventos para evitar sobrecarga

    if (error) {
      console.error('❌ Erro ao buscar eventos:', error)
      return NextResponse.json(
        { success: false, error: 'Erro ao buscar eventos' },
        { status: 500 }
      )
    }

    if (!events || events.length === 0) {
      console.log('📅 Nenhum evento encontrado para sincronizar')
      return NextResponse.json({
        success: true,
        message: 'Nenhum evento encontrado para sincronizar',
        synced_count: 0,
        filters_applied: {
          start_date_gte: now,
          status_in: ['CONFIRMADO', 'PENDENTE']
        }
      })
    }

    console.log(`📅 Encontrados ${events.length} eventos para sincronizar:`)
    events.forEach((event: any) => {
      console.log(`  - ${event.title} (${event.start_date}) - Status: ${event.status}`)
    })

    // 5. Sincronizar cada evento
    const syncResults = []
    let syncedCount = 0
    let errorCount = 0

    for (const event of events) {
      try {
        console.log(`🔄 Sincronizando evento: ${event.title}`)

        // Preparar dados do evento para o Google Calendar
        const startDateTime = new Date(event.start_date)
        const endDateTime = new Date(event.end_date)

        const calendarEvent = {
          summary: event.title,
          description: event.description || `Evento organizado pelo SECTI-EDU\n\nStatus: ${event.status}\n\nID: ${event.id}`,
          start: {
            dateTime: startDateTime.toISOString(),
            timeZone: 'America/Fortaleza'
          },
          end: {
            dateTime: endDateTime.toISOString(),
            timeZone: 'America/Fortaleza'
          },
          location: [event.local_texto, event.cidade].filter(Boolean).join(', '),
          source: {
            title: 'SECTI-EDU CRM',
            url: `${process.env.NEXT_PUBLIC_APP_URL}/eventos/${event.id}`
          }
        }

        // Verificar se já existe um evento com este ID no calendário
        const existingEvents = await calendar.events.list({
          auth: oauth2Client,
          calendarId: 'primary',
          q: event.title, // Buscar pelo título ao invés do ID
          showDeleted: false,
          singleEvents: true,
        })

        let result
        if (existingEvents.data.items && existingEvents.data.items.length > 0) {
          // Atualizar evento existente
          const existingEventId = existingEvents.data.items[0].id!
          result = await calendar.events.update({
            auth: oauth2Client,
            calendarId: 'primary',
            eventId: existingEventId,
            requestBody: {
              ...calendarEvent,
              summary: event.title, // Título limpo sem prefixo
            }
          })
          console.log(`✅ Evento atualizado: ${event.title}`)
        } else {
          // Criar novo evento
          result = await calendar.events.insert({
            auth: oauth2Client,
            calendarId: 'primary',
            requestBody: {
              ...calendarEvent,
              summary: event.title, // Título limpo sem prefixo
            }
          })
          console.log(`✅ Evento criado: ${event.title}`)
        }

        syncResults.push({
          eventId: event.id,
          title: event.title,
          success: true,
          googleEventId: result.data.id,
          googleEventUrl: result.data.htmlLink
        })

        syncedCount++

      } catch (eventError) {
        console.error(`❌ Erro ao sincronizar evento ${event.title}:`, eventError)
        
        syncResults.push({
          eventId: event.id,
          title: event.title,
          success: false,
          error: eventError instanceof Error ? eventError.message : 'Erro desconhecido'
        })

        errorCount++
      }
    }

    console.log(`✅ Sincronização concluída: ${syncedCount} sucessos, ${errorCount} erros`)

    return NextResponse.json({
      success: true,
      message: `Sincronização concluída com ${syncedCount} eventos`,
      synced_count: syncedCount,
      error_count: errorCount,
      results: syncResults,
      user: {
        id: userWithTokens.id,
        nome: userWithTokens.nome,
        email: userWithTokens.google_email
      }
    })

  } catch (error) {
    console.error('❌ Erro geral na sincronização:', error)
    
    // Verificar se é erro de autorização
    if (error instanceof Error && error.message.includes('invalid_grant')) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Token expirado ou inválido. Reautorize o Google Calendar.',
          requiresAuth: true 
        },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Erro interno do servidor' 
      },
      { status: 500 }
    )
  }
}
