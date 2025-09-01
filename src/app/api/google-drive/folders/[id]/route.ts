import { NextRequest, NextResponse } from 'next/server'
import { GoogleDriveAPI } from '@/lib/google/drive-api'

// GET - Buscar pasta específica do Google Drive
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: folderId } = await params

    if (!folderId) {
      return NextResponse.json(
        { success: false, error: 'ID da pasta é obrigatório' },
        { status: 400 }
      )
    }

    // Buscar pasta no Google Drive
    const folder = await GoogleDriveAPI.getFolder(folderId)

    return NextResponse.json({
      success: true,
      folder: folder
    })

  } catch (error) {
    console.error('Erro ao buscar pasta:', error)
    const errorMessage = error instanceof Error ? error.message : 'Erro interno do servidor'
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage
      },
      { status: 500 }
    )
  }
}
