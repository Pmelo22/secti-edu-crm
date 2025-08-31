import { NextRequest, NextResponse } from 'next/server'

// Exemplo: Deletar arquivo do Google Drive (simulado)
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  // Aqui você deletaria o arquivo na API do Google Drive
  return NextResponse.json({ success: true })
}
