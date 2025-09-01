import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// PATCH /api/events/[id]/drive-folder - Atualizar apenas os campos do Google Drive
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    console.log('PATCH /api/events/[id]/drive-folder - ID:', id)
    console.log('PATCH /api/events/[id]/drive-folder - Body:', JSON.stringify(body, null, 2))

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID do evento é obrigatório" },
        { status: 400 }
      )
    }

    // Validar se os campos necessários estão presentes
    if (!body.drive_folder_id && body.drive_folder_id !== null) {
      return NextResponse.json(
        { success: false, error: "drive_folder_id é obrigatório (pode ser null para limpar)" },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    // Verificar se o evento existe
    const { data: existingEvent, error: fetchError } = await supabase
      .from("events")
      .select("id, title")
      .eq("id", id)
      .single()

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: "Evento não encontrado" },
          { status: 404 }
        )
      }
      
      console.error("Erro ao buscar evento:", fetchError)
      return NextResponse.json(
        { success: false, error: "Erro ao buscar evento" },
        { status: 500 }
      )
    }

    // Preparar dados para atualização
    const updateData: any = {
      drive_folder_id: body.drive_folder_id
    }

    if (body.drive_folder_url !== undefined) {
      updateData.drive_folder_url = body.drive_folder_url
    }

    console.log('Dados para atualização no banco:', updateData)

    // Atualizar apenas os campos do Google Drive
    const { data: updatedEvent, error: updateError } = await supabase
      .from("events")
      .update(updateData)
      .eq("id", id)
      .select()
      .single()

    if (updateError) {
      console.error("Erro ao atualizar evento:", updateError)
      return NextResponse.json(
        { success: false, error: "Erro ao atualizar evento", details: updateError },
        { status: 500 }
      )
    }

    console.log('Evento atualizado com sucesso:', updatedEvent)

    return NextResponse.json({
      success: true,
      data: updatedEvent,
      message: "Dados do Google Drive atualizados com sucesso"
    })

  } catch (error) {
    console.error("Erro na atualização de Google Drive:", error)
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
