import { NextRequest, NextResponse } from 'next/server'
import { GoogleAuth } from '@/lib/google/auth'
import { ServerAuthService } from '@/lib/auth/server-auth-service'

// GET /api/auth/google-calendar/authorize - Iniciar processo de autorização do Google Calendar para o usuário
export async function GET(request: NextRequest) {
  try {
    // Verificar se o usuário está logado
    const user = await ServerAuthService.getCurrentUser(request)
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Usuário não autenticado' },
        { status: 401 }
      )
    }

    console.log(`🔐 Iniciando autorização Google Calendar para usuário: ${user.nome} (${user.id})`)

    // Configurar OAuth2 client
    const oauth2Client = await GoogleAuth.getOAuth2Client()
    
    // Definir escopos necessários para o Google Calendar
    const scopes = [
      'https://www.googleapis.com/auth/calendar',
      'https://www.googleapis.com/auth/calendar.events'
    ]

    // Gerar URL de autorização
    const authUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      state: user.id, // Incluir ID do usuário no state para identificá-lo no callback
      prompt: 'consent' // Força novo consent para obter refresh token
    })

    console.log(`🔗 URL de autorização gerada para usuário ${user.nome}`)

    return NextResponse.json({
      success: true,
      authUrl: authUrl,
      message: 'URL de autorização gerada com sucesso'
    })

  } catch (error) {
    console.error('❌ Erro ao gerar URL de autorização Google Calendar:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}
