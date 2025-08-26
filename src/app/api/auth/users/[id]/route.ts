import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Função para criar cliente Supabase com configuração customizada
function createSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
  
  return createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    },
    global: {
      fetch: (...args) => fetch(...args)
    }
  })
}

// GET /api/auth/users/[id] - Buscar usuário por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = createSupabaseClient()

    const { data: user, error } = await supabase
      .from('usuarios')
      .select('id, nome, username, cargo, ativo, criado_em, ultimo_login')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Erro ao buscar usuário:', error)
      return NextResponse.json(
        { error: 'Usuário não encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      user
    })

  } catch (error: any) {
    console.error('Erro na API do usuário:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor', message: error.message },
      { status: 500 }
    )
  }
}

// PUT /api/auth/users/[id] - Atualizar usuário
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { nome, username, cargo, ativo } = body

    const supabase = createSupabaseClient()

    // Verificar se username já existe (exceto para o próprio usuário)
    if (username) {
      const { data: existingUser } = await supabase
        .from('usuarios')
        .select('id')
        .eq('username', username.trim())
        .neq('id', id)
        .limit(1)

      if (existingUser && existingUser.length > 0) {
        return NextResponse.json(
          { error: 'Username já existe' },
          { status: 409 }
        )
      }
    }

    // Atualizar usuário
    const updateData: any = {}
    if (nome) updateData.nome = nome.trim()
    if (username) updateData.username = username.trim()
    if (cargo) updateData.cargo = cargo
    if (typeof ativo === 'boolean') updateData.ativo = ativo

    const { data: updatedUser, error } = await supabase
      .from('usuarios')
      .update(updateData)
      .eq('id', id)
      .select('id, nome, username, cargo, ativo, criado_em, ultimo_login')
      .single()

    if (error) {
      console.error('Erro ao atualizar usuário:', error)
      return NextResponse.json(
        { error: 'Erro ao atualizar usuário' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      user: updatedUser
    })

  } catch (error: any) {
    console.error('Erro ao atualizar usuário:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor', message: error.message },
      { status: 500 }
    )
  }
}

// DELETE /api/auth/users/[id] - Excluir usuário
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = createSupabaseClient()

    const { error } = await supabase
      .from('usuarios')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Erro ao excluir usuário:', error)
      return NextResponse.json(
        { error: 'Erro ao excluir usuário' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Usuário excluído com sucesso'
    })

  } catch (error: any) {
    console.error('Erro ao excluir usuário:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor', message: error.message },
      { status: 500 }
    )
  }
}
