import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// POST /api/setup/database - Configurar colunas necessárias no banco de dados
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    console.log('Iniciando setup do banco de dados...')

    // Verificar se as colunas já existem
    const { data: columns, error: checkError } = await supabase.rpc('check_columns', {
      table_name: 'events',
      column_names: ['drive_folder_id', 'drive_folder_url']
    })

    if (checkError) {
      console.log('Função check_columns não existe, tentando criar colunas diretamente...')
    }

    // Tentar adicionar as colunas (se não existirem, o PostgreSQL irá ignorar)
    const queries = [
      'ALTER TABLE events ADD COLUMN drive_folder_id TEXT',
      'ALTER TABLE events ADD COLUMN drive_folder_url TEXT'
    ]

    const results = []

    for (const query of queries) {
      try {
        const { data, error } = await supabase.rpc('exec_sql', { sql: query })
        if (error) {
          console.log(`Query "${query}" - Erro (pode ser normal se coluna já existe):`, error.message)
          results.push({ query, status: 'error', message: error.message })
        } else {
          console.log(`Query "${query}" - Sucesso`)
          results.push({ query, status: 'success' })
        }
      } catch (err) {
        console.log(`Query "${query}" - Exceção:`, err)
        results.push({ query, status: 'exception', message: (err as Error).message })
      }
    }

    // Verificar se as colunas existem agora
    const { data: tableInfo } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type')
      .eq('table_name', 'events')
      .in('column_name', ['drive_folder_id', 'drive_folder_url'])

    return NextResponse.json({
      success: true,
      message: "Setup do banco de dados executado",
      results,
      existingColumns: tableInfo
    })

  } catch (error) {
    console.error("Erro no setup do banco de dados:", error)
    return NextResponse.json(
      { 
        success: false, 
        error: "Erro no setup do banco de dados", 
        details: (error as Error).message 
      },
      { status: 500 }
    )
  }
}
