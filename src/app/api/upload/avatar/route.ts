import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Função para criar cliente Supabase com privilégios administrativos
function createSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
  
  return createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const userId = formData.get('userId') as string

    if (!file || !userId) {
      return NextResponse.json(
        { error: 'Arquivo e ID do usuário são obrigatórios' },
        { status: 400 }
      )
    }

    // Validações
    if (file.size > 3 * 1024 * 1024) { // 3MB
      return NextResponse.json(
        { error: 'Arquivo muito grande. Máximo 3MB.' },
        { status: 400 }
      )
    }

    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'Arquivo deve ser uma imagem.' },
        { status: 400 }
      )
    }

    const supabase = createSupabaseClient()

    // Criar nome único para o arquivo
    const fileExt = file.name.split('.').pop()
    const fileName = `${userId}-${Date.now()}.${fileExt}`

    console.log('Fazendo upload do arquivo:', fileName)

    // Upload para o bucket
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('user-avatars')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true,
        contentType: file.type
      })

    if (uploadError) {
      console.error('Erro no upload:', uploadError)
      return NextResponse.json(
        { error: `Erro no upload: ${uploadError.message}` },
        { status: 500 }
      )
    }

    // Obter URL pública
    const { data: urlData } = supabase.storage
      .from('user-avatars')
      .getPublicUrl(fileName)

    if (!urlData?.publicUrl) {
      return NextResponse.json(
        { error: 'Erro ao obter URL do avatar' },
        { status: 500 }
      )
    }

    // Atualizar perfil do usuário
    const { error: updateError } = await supabase
      .from('usuarios')
      .update({ avatar_url: urlData.publicUrl })
      .eq('id', userId)

    if (updateError) {
      console.error('Erro ao atualizar perfil:', updateError)
      return NextResponse.json(
        { error: 'Erro ao atualizar perfil do usuário' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      avatarUrl: urlData.publicUrl
    })

  } catch (error: any) {
    console.error('Erro geral no upload:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor', message: error.message },
      { status: 500 }
    )
  }
}
