import { NextRequest, NextResponse } from 'next/server'
import { GoogleDriveAPI } from '@/lib/google/drive-api'

// GET - Listar arquivos de uma pasta específica
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: folderId } = await params

    if (!folderId) {
      return NextResponse.json(
        { success: false, error: 'ID da pasta é obrigatório' },
        { status: 400 }
      )
    }

    // Buscar arquivos da pasta no Google Drive
    const files = await GoogleDriveAPI.listFiles(folderId)

    return NextResponse.json({
      success: true,
      files: files
    })

  } catch (error) {
    console.error('Erro ao listar arquivos da pasta:', error)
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
