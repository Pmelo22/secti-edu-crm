import { NextRequest, NextResponse } from "next/server"
import { createClient, createAdminClient } from "@/lib/supabase/server"

// GET /api/events/[id]/participants - Listar participantes do evento
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID do evento é obrigatório" },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    // Buscar participantes do evento
    const { data: participants, error } = await supabase
      .from("event_participantes")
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
          cidade,
          notas
        )
      `)
      .eq("event_id", id)
      .order("data_participacao", { ascending: false })

    if (error) {
      console.error("Erro ao buscar participantes:", error)
      return NextResponse.json(
        { success: false, error: "Erro ao buscar participantes" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: participants || []
    })

  } catch (error) {
    console.error("Erro na API de participantes:", error)
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}

// POST /api/events/[id]/participants - Adicionar participante ao evento
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID do evento é obrigatório" },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    // Verificar se o evento existe
    const { data: event, error: eventError } = await supabase
      .from("events")
      .select("id")
      .eq("id", id)
      .single()

    if (eventError || !event) {
      return NextResponse.json(
        { success: false, error: "Evento não encontrado" },
        { status: 404 }
      )
    }

    let participantId: string

    // Se foi fornecido um participante_id, usar participante existente
    if (body.participante_id) {
      participantId = body.participante_id

      // Verificar se o participante existe
      const { data: participante, error: participanteError } = await supabase
        .from("participantes")
        .select("id")
        .eq("id", participantId)
        .single()

      if (participanteError || !participante) {
        return NextResponse.json(
          { success: false, error: "Participante não encontrado" },
          { status: 404 }
        )
      }
    } else {
      // Criar novo participante
      const { nome, cpf, email, telefone, nascimento, escola, cidade, notas } = body

      if (!nome || !cpf) {
        return NextResponse.json(
          { success: false, error: "Nome e CPF são obrigatórios" },
          { status: 400 }
        )
      }

      // Verificar se CPF já existe
      const { data: existingParticipant } = await supabase
        .from("participantes")
        .select("id")
        .eq("cpf", cpf.replace(/\D/g, ''))
        .single()

      if (existingParticipant) {
        return NextResponse.json(
          { success: false, error: "CPF já cadastrado" },
          { status: 400 }
        )
      }

      // Criar participante
      const adminClient = await createAdminClient()
      const { data: novoParticipante, error: criarError } = await adminClient
        .from("participantes")
        .insert({
          nome: nome.trim(),
          cpf: cpf.replace(/\D/g, ''),
          email: email || null,
          telefone: telefone || null,
          nascimento: nascimento || null,
          escola: escola || null,
          cidade: cidade || null,
          notas: notas || null
        })
        .select("id")
        .single()

      if (criarError || !novoParticipante) {
        console.error("Erro ao criar participante:", criarError)
        return NextResponse.json(
          { success: false, error: "Erro ao criar participante" },
          { status: 500 }
        )
      }

      participantId = novoParticipante.id
    }

    // Verificar se participante já está no evento
    const { data: existingEventParticipant } = await supabase
      .from("event_participantes")
      .select("id")
      .eq("event_id", id)
      .eq("participante_id", participantId)
      .single()

    if (existingEventParticipant) {
      return NextResponse.json(
        { success: false, error: "Participante já está inscrito neste evento" },
        { status: 400 }
      )
    }

    // Adicionar participante ao evento
    const { data, error } = await supabase
      .from("event_participantes")
      .insert({
        event_id: id,
        participante_id: participantId,
        presente: false,
        data_participacao: new Date().toISOString()
      })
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
          cidade,
          notas
        )
      `)
      .single()

    if (error) {
      console.error("Erro ao adicionar participante ao evento:", error)
      return NextResponse.json(
        { success: false, error: "Erro ao adicionar participante ao evento" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data,
      message: "Participante adicionado ao evento com sucesso"
    })

  } catch (error) {
    console.error("Erro ao processar solicitação:", error)
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
