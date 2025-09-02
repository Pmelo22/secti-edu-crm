import { NextRequest, NextResponse } from 'next/server'
import { google } from 'googleapis'
import { createClient } from '@/lib/supabase/server'

// GET /api/auth/google/calendar/callback - Callback após autorização do usuário
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const state = searchParams.get('state')
    const error = searchParams.get('error')

    if (error) {
      console.error('Erro na autorização Google:', error)
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/calendario?error=authorization_denied`)
    }

    if (!code || !state) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/calendario?error=invalid_callback`)
    }

    // Extrair dados do state
    const { userId, redirectUrl } = JSON.parse(state)

    // Configurar OAuth2 client
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_DRIVE_CLIENT_ID,
      process.env.GOOGLE_DRIVE_CLIENT_SECRET,
      `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/google/calendar/callback`
    )

    // Trocar código por tokens
    const { tokens } = await oauth2Client.getToken(code)
    oauth2Client.setCredentials(tokens)

    console.log(`✅ Autorização Google Calendar recebida para usuário ${userId}`)

    // Obter informações do usuário no Google
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client })
    const { data: userInfo } = await oauth2.userinfo.get()

    console.log(`📧 Email autorizado: ${userInfo.email}`)

    // Salvar tokens no banco de dados do usuário
    const supabase = await createClient()
    
    const { error: updateError } = await supabase
      .from('equipe')
      .update({
        google_calendar_access_token: tokens.access_token,
        google_calendar_refresh_token: tokens.refresh_token,
        google_calendar_email: userInfo.email,
        google_calendar_authorized_at: new Date().toISOString()
      })
      .eq('id', userId)

    if (updateError) {
      console.error('Erro ao salvar tokens:', updateError)
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/calendario?error=save_failed`)
    }

    console.log(`💾 Tokens salvos para usuário ${userId}`)

    // Redirecionar de volta para o calendário com sucesso
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}${redirectUrl}?success=google_calendar_authorized`)

  } catch (error) {
    console.error('Erro no callback Google Calendar:', error)
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/calendario?error=callback_failed`)
  }
}
