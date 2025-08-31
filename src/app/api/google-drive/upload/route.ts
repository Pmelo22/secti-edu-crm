import { NextRequest, NextResponse } from 'next/server'

// Exemplo: Upload de arquivo para o Google Drive (simulado)
export async function POST(request: NextRequest) {
  // Aqui você faria o upload real para o Google Drive
  // Exemplo de resposta simulada:
  return NextResponse.json({
    file: {
      id: 'fake-file-id',
      name: 'Arquivo Exemplo.pdf',
      mimeType: 'application/pdf',
      webViewLink: 'https://drive.google.com/file/d/fake-file-id/view',
      createdTime: new Date().toISOString(),
      modifiedTime: new Date().toISOString(),
    }
  })
}
