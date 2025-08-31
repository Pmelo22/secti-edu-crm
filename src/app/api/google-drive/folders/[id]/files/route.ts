import { NextRequest, NextResponse } from 'next/server'

// Exemplo: Listar arquivos de uma pasta do Google Drive (simulado)
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  // Aqui você listaria arquivos da pasta na API do Google Drive
  return NextResponse.json({
    files: [
      {
        id: 'fake-file-id',
        name: 'Arquivo Exemplo.pdf',
        mimeType: 'application/pdf',
        webViewLink: 'https://drive.google.com/file/d/fake-file-id/view',
        createdTime: new Date().toISOString(),
        modifiedTime: new Date().toISOString(),
      }
    ]
  })
}
