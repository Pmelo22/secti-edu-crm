import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST() {
  try {
    const supabase = await createClient()

    // Verificar se o usuário está autenticado
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    // Script de criação das tabelas
    const createTablesSQL = `
      -- Tabela de categorias de eventos
      CREATE TABLE IF NOT EXISTS event_categories (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        description TEXT,
        color VARCHAR(7) DEFAULT '#3B82F6',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      -- Tabela principal de eventos educacionais
      CREATE TABLE IF NOT EXISTS educational_events (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        description TEXT,
        event_type VARCHAR(50) NOT NULL CHECK (event_type IN ('workshop', 'seminar', 'course', 'conference', 'webinar', 'training')),
        category_id UUID REFERENCES event_categories(id) ON DELETE SET NULL,
        start_date TIMESTAMP WITH TIME ZONE NOT NULL,
        end_date TIMESTAMP WITH TIME ZONE NOT NULL,
        location VARCHAR(200),
        is_online BOOLEAN DEFAULT FALSE,
        online_link VARCHAR(500),
        max_participants INTEGER,
        current_participants INTEGER DEFAULT 0,
        price DECIMAL(10,2) DEFAULT 0.00,
        status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'cancelled', 'completed')),
        instructor_name VARCHAR(100),
        instructor_email VARCHAR(100),
        instructor_bio TEXT,
        requirements TEXT,
        materials TEXT,
        certificate_available BOOLEAN DEFAULT FALSE,
        created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        
        CONSTRAINT valid_dates CHECK (end_date > start_date),
        CONSTRAINT valid_participants CHECK (current_participants <= max_participants OR max_participants IS NULL)
      );

      -- Tabela de inscrições/participantes
      CREATE TABLE IF NOT EXISTS event_registrations (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        event_id UUID NOT NULL REFERENCES educational_events(id) ON DELETE CASCADE,
        participant_name VARCHAR(100) NOT NULL,
        participant_email VARCHAR(100) NOT NULL,
        participant_phone VARCHAR(20),
        registration_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        status VARCHAR(20) DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'attended')),
        payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
        notes TEXT,
        created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
        
        UNIQUE(event_id, participant_email)
      );

      -- Tabela de tags para eventos
      CREATE TABLE IF NOT EXISTS event_tags (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        name VARCHAR(50) NOT NULL UNIQUE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      -- Tabela de relacionamento entre eventos e tags
      CREATE TABLE IF NOT EXISTS event_tag_relations (
        event_id UUID NOT NULL REFERENCES educational_events(id) ON DELETE CASCADE,
        tag_id UUID NOT NULL REFERENCES event_tags(id) ON DELETE CASCADE,
        PRIMARY KEY (event_id, tag_id)
      );
    `

    // Executar o script usando o cliente do Supabase
    const { error } = await supabase.rpc('exec_sql', { sql: createTablesSQL })

    if (error) {
      console.error("Erro ao criar tabelas:", error)
      return NextResponse.json({ error: "Erro ao criar tabelas: " + error.message }, { status: 500 })
    }

    return NextResponse.json({ message: "Tabelas criadas com sucesso!" })

  } catch (error) {
    console.error("Erro:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
