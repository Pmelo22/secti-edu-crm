import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// DELETE /api/events/[id]/participants/[participantId] - Remover participante do evento
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; participantId: string }> }
) {
  try {
    const { id, participantId } = await params

    if (!id || !participantId) {
      return NextResponse.json(
        { success: false, error: "ID do evento e ID do participante são obrigatórios" },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    // Remover relação evento-participante
    const { error } = await supabase
      .from("event_participantes")
      .delete()
      .eq("event_id", id)
      .eq("participante_id", participantId)

    if (error) {
      console.error("Erro ao remover participante:", error)
      return NextResponse.json(
        { success: false, error: "Erro ao remover participante" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "Participante removido com sucesso"
    })

  } catch (error) {
    console.error("Erro ao remover participante:", error)
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}

// PATCH /api/events/[id]/participants/[participantId] - Atualizar presença do participante
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; participantId: string }> }
) {
  try {
    const { id, participantId } = await params
    const body = await request.json()

    if (!id || !participantId) {
      return NextResponse.json(
        { success: false, error: "ID do evento e ID do participante são obrigatórios" },
        { status: 400 }
      )
    }

    const { presente } = body

    if (typeof presente !== 'boolean') {
      return NextResponse.json(
        { success: false, error: "Campo 'presente' deve ser um booleano" },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    // Atualizar presença
    const { data, error } = await supabase
      .from("event_participantes")
      .update({ presente, updated_at: new Date().toISOString() })
      .eq("event_id", id)
      .eq("participante_id", participantId)
      .select(`
        id,
        presente,
        data_participacao,
        participante:participantes (
          id,
          nome,
          cpf,
          email,
          telefone,
          nascimento,
          escola,
          cidade
        )
      `)
      .single()

    if (error) {
      console.error("Erro ao atualizar presença:", error)
      return NextResponse.json(
        { success: false, error: "Erro ao atualizar presença" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data,
      message: "Presença atualizada com sucesso"
    })

  } catch (error) {
    console.error("Erro ao atualizar presença:", error)
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
