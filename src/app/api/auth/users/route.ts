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

// GET /api/auth/users - Buscar todos os usuários
export async function GET() {
  try {
    console.log('Iniciando busca de usuários...')
    
    const supabase = createSupabaseClient()

    console.log('Cliente Supabase criado, executando query...')
    
    const { data: users, error } = await supabase
      .from('usuarios')
      .select('id, nome, username, cargo, ativo, criado_em, ultimo_login')
      .order('nome')

    if (error) {
      console.error('Erro do Supabase ao buscar usuários:', error)
      return NextResponse.json(
        { error: 'Erro interno do servidor', details: error.message },
        { status: 500 }
      )
    }

    console.log(`Usuários encontrados: ${users?.length || 0}`)

    return NextResponse.json({
      success: true,
      users: users || []
    })

  } catch (error: any) {
    console.error('Erro ao buscar usuários:', {
      message: error.message,
      details: error.toString(),
      hint: error.hint || '',
      code: error.code || ''
    })
    
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        message: error.message,
        details: error.toString()
      },
      { status: 500 }
    )
  }
}

// POST /api/auth/users - Criar novo usuário
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { nome, username, password, cargo } = body

    if (!nome || !username || !password || !cargo) {
      return NextResponse.json(
        { error: 'Todos os campos são obrigatórios' },
        { status: 400 }
      )
    }

    const supabase = createSupabaseClient()

    // Verificar se username já existe
    const { data: existingUser } = await supabase
      .from('usuarios')
      .select('id')
      .eq('username', username.trim())
      .limit(1)

    if (existingUser && existingUser.length > 0) {
      return NextResponse.json(
        { error: 'Username já existe' },
        { status: 409 }
      )
    }

    // Criar usuário
    const { data: newUser, error } = await supabase
      .from('usuarios')
      .insert({
        nome: nome.trim(),
        username: username.trim(),
        password, // Em produção, fazer hash da senha
        cargo,
        ativo: true,
        criado_em: new Date().toISOString()
      })
      .select('id, nome, username, cargo, ativo, criado_em')
      .single()

    if (error) {
      console.error('Erro ao criar usuário:', error)
      return NextResponse.json(
        { error: 'Erro ao criar usuário' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      user: newUser
    })

  } catch (error: any) {
    console.error('Erro ao criar usuário:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor', message: error.message },
      { status: 500 }
    )
  }
}
