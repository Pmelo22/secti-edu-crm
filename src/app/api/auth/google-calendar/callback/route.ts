import { NextRequest, NextResponse } from 'next/server'
import { GoogleAuth } from '@/lib/google/auth'
import { ServerAuthService } from '@/lib/auth/server-auth-service'
import { google } from 'googleapis'

// GET /api/auth/google-calendar/callback - Processar callback de autorização do Google Calendar
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const state = searchParams.get('state') // ID do usuário
    const error = searchParams.get('error')

    if (error) {
      console.log('❌ Usuário negou autorização Google Calendar:', error)
      return NextResponse.redirect(
        new URL('/calendario?auth=denied', request.url)
      )
    }

    if (!code || !state) {
      console.log('❌ Parâmetros inválidos no callback')
      return NextResponse.redirect(
        new URL('/calendario?auth=error', request.url)
      )
    }

    console.log(`🔐 Processando callback Google Calendar para usuário: ${state}`)

    // Configurar OAuth2 client
    const oauth2Client = await GoogleAuth.getOAuth2Client()

    // Trocar código por tokens
    const { tokens } = await oauth2Client.getToken(code)
    console.log('✅ Tokens obtidos do Google:', Object.keys(tokens))

    // Salvar tokens no banco de dados
    const success = await ServerAuthService.updateGoogleCalendarTokens(state, tokens)
    
    if (!success) {
      console.log('❌ Erro ao salvar tokens no banco')
      return NextResponse.redirect(
        new URL('/calendario?auth=error', request.url)
      )
    }

    // Verificar se temos acesso ao Google Calendar
    oauth2Client.setCredentials(tokens)
    const calendar = google.calendar({ version: 'v3', auth: oauth2Client })
    
    try {
      // Testar acesso listando calendários
      const calendarList = await calendar.calendarList.list()
      console.log(`✅ Acesso ao Google Calendar verificado: ${calendarList.data.items?.length} calendários`)
    } catch (calendarError) {
      console.log('⚠️ Aviso: Não foi possível verificar acesso ao calendar:', calendarError)
    }

    console.log(`✅ Autorização Google Calendar concluída para usuário: ${state}`)
    
    // Redirecionar de volta para o calendário com sucesso
    return NextResponse.redirect(
      new URL('/calendario?auth=success', request.url)
    )

  } catch (error) {
    console.error('❌ Erro no callback Google Calendar:', error)
    return NextResponse.redirect(
      new URL('/calendario?auth=error', request.url)
    )
  }
}
