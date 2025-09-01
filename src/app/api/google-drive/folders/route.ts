import { NextRequest, NextResponse } from 'next/server'
import { GoogleDriveAPI } from '@/lib/google/drive-api'

// POST - Criar nova pasta no Google Drive
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, parentId, eventId, description } = body

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'Nome da pasta é obrigatório' },
        { status: 400 }
      )
    }

    // Criar pasta no Google Drive
    const folder = await GoogleDriveAPI.createFolder(name, parentId)

    // Se for um evento, atualizar o banco de dados
    if (eventId) {
      try {
        const updateResponse = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/events/${eventId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            drive_folder_id: folder.id,
            drive_folder_url: folder.webViewLink
          }),
        })

        if (!updateResponse.ok) {
          console.error('Erro ao atualizar evento com dados da pasta')
        }
      } catch (error) {
        console.error('Erro ao atualizar evento:', error)
      }
    }

    return NextResponse.json({
      success: true,
      folder: folder
    })

  } catch (error) {
    console.error('Erro na API de criação de pasta:', error)
    const errorMessage = error instanceof Error ? error.message : 'Erro interno do servidor'
    const errorDetails = error instanceof Error ? error.toString() : String(error)
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage,
        details: errorDetails
      },
      { status: 500 }
    )
  }
}

// GET - Listar pastas (opcional)
export async function GET(request: NextRequest) {
  try {
    // Esta rota pode ser expandida para listar pastas se necessário
    return NextResponse.json({
      success: true,
      message: 'Use POST para criar pastas ou GET /folders/{id} para buscar pasta específica'
    })
  } catch (error) {
    console.error('Erro na API de pastas:', error)
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
