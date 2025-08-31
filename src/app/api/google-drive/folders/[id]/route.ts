import { NextRequest, NextResponse } from 'next/server'

// Exemplo: Buscar pasta específica do Google Drive (simulado)
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  // Aqui você buscaria a pasta pelo ID na API do Google Drive
  return NextResponse.json({
    folder: {
      id: params.id,
      name: 'Pasta Exemplo',
      webViewLink: `https://drive.google.com/drive/folders/${params.id}`,
      createdTime: new Date().toISOString(),
    }
  })
}
