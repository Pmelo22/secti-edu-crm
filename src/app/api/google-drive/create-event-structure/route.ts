import { NextRequest, NextResponse } from 'next/server'
import { GoogleDriveAPI } from '@/lib/google/drive-api'

// POST - API para criar estrutura completa de evento
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { eventName, eventDate, eventId } = body

    console.log('Dados recebidos:', { eventName, eventDate, eventId })

    if (!eventName || eventName === 'Evento Sem Nome') {
      return NextResponse.json(
        { success: false, error: 'Nome do evento é obrigatório e não pode ser "Evento Sem Nome"' },
        { status: 400 }
      )
    }

    console.log('Criando estrutura de pastas para:', eventName, 'Data:', eventDate)

    // Criar estrutura completa de pastas
    const result = await GoogleDriveAPI.createEventStructure(eventName, eventDate)

    console.log('Estrutura criada com sucesso:', {
      mainFolderId: result.mainFolder.id,
      mainFolderName: result.mainFolder.name,
      subFoldersCount: result.subFolders.length
    })

    return NextResponse.json({
      success: true,
      mainFolder: result.mainFolder,
      subFolders: result.subFolders,
      message: 'Estrutura de pastas criada com sucesso!'
    })

  } catch (error) {
    console.error('Erro ao criar estrutura de evento:', error)
    const errorMessage = error instanceof Error ? error.message : 'Erro interno do servidor'
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage,
        details: error instanceof Error ? error.stack : String(error)
      },
      { status: 500 }
    )
  }
}

// GET - Teste de conectividade
export async function GET() {
  return NextResponse.json({
    success: true,
    message: 'API de estrutura de eventos funcionando',
    credentials: {
      hasClientId: !!process.env.GOOGLE_DRIVE_CLIENT_ID,
      hasClientSecret: !!process.env.GOOGLE_DRIVE_CLIENT_SECRET,
      hasRefreshToken: !!process.env.GOOGLE_DRIVE_REFRESH_TOKEN,
      hasParentFolder: !!process.env.GOOGLE_DRIVE_FOLDER_PARENT
    }
  })
}
