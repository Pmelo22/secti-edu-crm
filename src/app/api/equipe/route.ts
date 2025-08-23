import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { equipeSchema } from "@/lib/validations/schemas"
import { logAuditAction, getClientIP, getUserAgent } from "@/lib/audit/logger"
import { z } from "zod"

// GET /api/equipe - Listar membros da equipe
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const includeInactive = searchParams.get('include_inactive') === 'true'

    const supabase = await createClient()

    let query = supabase
      .from("equipe")
      .select("*")
      .order("nome")

    if (!includeInactive) {
      query = query.eq("ativo", true)
    }

    const { data, error } = await query

    if (error) {
      console.error("Erro ao buscar equipe:", error)
      return NextResponse.json(
        { success: false, error: "Erro ao buscar equipe" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: data || [],
      total: data?.length || 0
    })

  } catch (error) {
    console.error("Erro na API de equipe:", error)
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}

// POST /api/equipe - Criar novo membro da equipe
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validar dados de entrada
    const validatedData = equipeSchema.parse(body)

    const supabase = await createClient()

    // Verificar se já existe membro com o mesmo email
    if (validatedData.email) {
      const { data: existing } = await supabase
        .from("equipe")
        .select("id, nome")
        .eq("email", validatedData.email)
        .eq("ativo", true)
        .single()

      if (existing) {
        return NextResponse.json(
          { 
            success: false, 
            error: "Email já cadastrado",
            details: `Este email já está sendo usado por: ${existing.nome}`
          },
          { status: 409 }
        )
      }
    }

    // Preparar dados do membro
    const equipeData = {
      nome: validatedData.nome,
      funcao: validatedData.funcao || null,
      email: validatedData.email || null,
      telefone: validatedData.telefone || null,
      avatar_url: validatedData.avatar_url || null,
      ativo: validatedData.ativo
    }

    // Inserir membro
    const { data: membro, error: insertError } = await supabase
      .from("equipe")
      .insert(equipeData)
      .select()
      .single()

    if (insertError) {
      console.error("Erro ao criar membro da equipe:", insertError)
      return NextResponse.json(
        { success: false, error: "Erro ao criar membro da equipe" },
        { status: 500 }
      )
    }

    // Log de auditoria
    await logAuditAction({
      entidade: 'equipe',
      entidade_id: membro.id,
      acao: 'CREATE',
      depois: equipeData,
      autor: 'system', // TODO: pegar usuário real quando implementar auth
      user_agent: getUserAgent(request),
      ip_address: getClientIP(request)
    })

    return NextResponse.json({
      success: true,
      data: membro,
      message: "Membro da equipe criado com sucesso"
    }, { status: 201 })

  } catch (error) {
    console.error("Erro na criação de membro da equipe:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Dados inválidos", details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
