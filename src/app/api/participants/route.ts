import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/participants - Buscar participantes cadastrados
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q') || ''
    const limit = parseInt(searchParams.get('limit') || '20')

    const supabase = await createClient()

    let queryBuilder = supabase
      .from("participantes")
      .select("id, nome, cpf, email, telefone, nascimento, escola, cidade, notas")
      .order('nome')
      .limit(limit)

    // Se há uma query de busca, filtrar
    if (query) {
      queryBuilder = queryBuilder.or(`nome.ilike.%${query}%,cpf.ilike.%${query}%,email.ilike.%${query}%`)
    }

    const { data, error } = await queryBuilder

    if (error) {
      console.error("Erro ao buscar participantes:", error)
      return NextResponse.json(
        { success: false, error: "Erro ao buscar participantes" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: data || []
    })

  } catch (error) {
    console.error("Erro ao buscar participantes:", error)
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}

// POST /api/participants - Criar novo participante
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { nome, cpf, email, telefone, nascimento, escola, cidade, notas } = body

    if (!nome || !cpf) {
      return NextResponse.json(
        { success: false, error: "Nome e CPF são obrigatórios" },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    // Verificar se CPF já existe
    const { data: existingParticipant } = await supabase
      .from("participantes")
      .select("id")
      .eq("cpf", cpf)
      .single()

    if (existingParticipant) {
      return NextResponse.json(
        { success: false, error: "CPF já cadastrado" },
        { status: 400 }
      )
    }

    // Criar novo participante
    const { data, error } = await supabase
      .from("participantes")
      .insert({
        nome,
        cpf,
        email: email || null,
        telefone: telefone || null,
        nascimento: nascimento || null,
        escola: escola || null,
        cidade: cidade || null,
        notas: notas || null
      })
      .select("id, nome, cpf, email, telefone, nascimento, escola, cidade, notas")
      .single()

    if (error) {
      console.error("Erro ao criar participante:", error)
      return NextResponse.json(
        { success: false, error: "Erro ao criar participante" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data,
      message: "Participante criado com sucesso"
    })

  } catch (error) {
    console.error("Erro ao criar participante:", error)
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
