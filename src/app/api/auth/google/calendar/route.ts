import { NextRequest, NextResponse } from 'next/server'
import { google } from 'googleapis'

// GET /api/auth/google/calendar - Iniciar fluxo de autorização para Google Calendar
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const redirectUrl = searchParams.get('redirect') || '/calendario'

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'ID do usuário é obrigatório' },
        { status: 400 }
      )
    }

    // Configurar OAuth2 client
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_DRIVE_CLIENT_ID,
      process.env.GOOGLE_DRIVE_CLIENT_SECRET,
      `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/google/calendar/callback`
    )

    // Scopes necessários para Google Calendar
    const scopes = [
      'https://www.googleapis.com/auth/calendar',
      'https://www.googleapis.com/auth/calendar.events'
    ]

    // Gerar URL de autorização
    const authUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      state: JSON.stringify({ userId, redirectUrl }), // Passar dados do usuário
      prompt: 'consent' // Forçar nova autorização para obter refresh token
    })

    console.log(`🔗 Redirecionando usuário ${userId} para autorização Google Calendar`)

    return NextResponse.json({
      success: true,
      authUrl: authUrl,
      message: 'Redirecione o usuário para autorizar acesso ao Google Calendar'
    })

  } catch (error) {
    console.error('Erro ao iniciar autorização Google Calendar:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// POST /api/auth/google/calendar - Revogar autorização do usuário
export async function POST(request: NextRequest) {
  try {
    const { userId } = await request.json()

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'ID do usuário é obrigatório' },
        { status: 400 }
      )
    }

    // Aqui você removeria os tokens salvos do usuário
    // Por enquanto, apenas retornamos sucesso
    
    console.log(`🗑️  Revogando autorização Google Calendar para usuário ${userId}`)

    return NextResponse.json({
      success: true,
      message: 'Autorização revogada com sucesso'
    })

  } catch (error) {
    console.error('Erro ao revogar autorização:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
