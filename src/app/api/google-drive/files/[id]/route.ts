import { NextRequest, NextResponse } from 'next/server'
import { GoogleDriveAPI } from '@/lib/google/drive-api'

// DELETE - Deletar arquivo do Google Drive
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: fileId } = await params

    if (!fileId) {
      return NextResponse.json(
        { success: false, error: 'ID do arquivo é obrigatório' },
        { status: 400 }
      )
    }

    // Deletar arquivo do Google Drive
    await GoogleDriveAPI.deleteFile(fileId)

    return NextResponse.json({
      success: true,
      message: 'Arquivo deletado com sucesso'
    })

  } catch (error) {
    console.error('Erro ao deletar arquivo:', error)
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
