import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { eventSchema } from "@/lib/validations/schemas"
import { logEventUpdate, logEventDelete, getClientIP, getUserAgent } from "@/lib/audit/logger"
import { z } from "zod"

// GET /api/events/[id] - Buscar evento por ID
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

    const { data: event, error } = await supabase
      .from("events")
      .select(`
        *,
        category:categorias (
          id,
          nome,
          cor,
          icone
        ),
        event_equipe (
          equipe_id,
          papel,
          created_at,
          equipe (
            id,
            nome,
            funcao,
            email,
            telefone,
            avatar_url
          )
        )
      `)
      .eq("id", id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: "Evento não encontrado" },
          { status: 404 }
        )
      }
      
      console.error("Erro ao buscar evento:", error)
      return NextResponse.json(
        { success: false, error: "Erro ao buscar evento" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: event
    })

  } catch (error) {
    console.error("Erro na API de evento:", error)
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}

// PUT /api/events/[id] - Atualizar evento
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    console.log('PUT /api/events/[id] - ID:', id)
    console.log('PUT /api/events/[id] - Body:', JSON.stringify(body, null, 2))

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID do evento é obrigatório" },
        { status: 400 }
      )
    }

    // Validar dados de entrada
    try {
      const validatedData = eventSchema.parse(body)
      console.log('Dados validados com sucesso:', JSON.stringify(validatedData, null, 2))
    } catch (validationError) {
      console.error('Erro de validação:', validationError)
      if (validationError instanceof z.ZodError) {
        return NextResponse.json(
          { success: false, error: "Dados inválidos", details: validationError.errors },
          { status: 400 }
        )
      }
      throw validationError
    }

    const validatedData = eventSchema.parse(body)

    const supabase = await createClient()

    // Buscar dados atuais para auditoria
    const { data: currentEvent, error: fetchError } = await supabase
      .from("events")
      .select("*")
      .eq("id", id)
      .single()

    console.log('Evento atual encontrado:', currentEvent ? 'Sim' : 'Não')
    if (fetchError) {
      console.error('Erro ao buscar evento atual:', fetchError)
    }

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: "Evento não encontrado" },
          { status: 404 }
        )
      }
      
      console.error("Erro ao buscar evento atual:", fetchError)
      return NextResponse.json(
        { success: false, error: "Erro ao buscar evento" },
        { status: 500 }
      )
    }

    // Verificar conflitos de horário/local (excluindo o próprio evento)
    if (!validatedData.is_online && validatedData.local_texto) {
      console.log('Verificando conflitos para evento ID:', id)
      console.log('Dados para verificação:', {
        cidade: validatedData.cidade,
        local_texto: validatedData.local_texto,
        start_date: validatedData.start_date,
        end_date: validatedData.end_date
      })

      const { data: conflicts } = await supabase
        .from("events")
        .select("id, title, start_date, end_date")
        .eq("cidade", validatedData.cidade)
        .eq("local_texto", validatedData.local_texto)
        .gte("end_date", validatedData.start_date)
        .lte("start_date", validatedData.end_date)
        .neq("status", "CANCELADO")
        .neq("id", id) // Excluir o próprio evento

      console.log('Conflitos encontrados:', conflicts)

      if (conflicts && conflicts.length > 0) {
        console.log('Retornando erro de conflito para:', conflicts[0].title)
        return NextResponse.json(
          { 
            success: false, 
            error: "Conflito de horário detectado",
            details: `Já existe um evento no mesmo local e horário: ${conflicts[0].title}`
          },
          { status: 409 }
        )
      }
    }

    // Preparar dados atualizados
    const updatedData = {
      title: validatedData.title,
      nome_popular: validatedData.nome_popular || null,
      description: validatedData.description || null,
      event_type: validatedData.event_type,
      category_id: validatedData.category_id || null,
      start_date: validatedData.start_date,
      end_date: validatedData.end_date,
      turno: validatedData.turno,
      cidade: validatedData.cidade,
      local_texto: validatedData.local_texto,
      is_online: validatedData.is_online,
      online_link: validatedData.online_link || null,
      max_participants: validatedData.max_participants || null,
      price: validatedData.price,
      status: validatedData.status,
      instructor_name: validatedData.instructor_name || null,
      instructor_email: validatedData.instructor_email || null,
      certificate_available: validatedData.certificate_available,
      notas: validatedData.notas || null,
      updated_at: new Date().toISOString()
    }

    console.log('Dados preparados para atualização:', JSON.stringify(updatedData, null, 2))

    // Atualizar evento
    const { data: updatedEvent, error: updateError } = await supabase
      .from("events")
      .update(updatedData)
      .eq("id", id)
      .select()
      .single()

    console.log('Resultado da atualização:', {
      success: !updateError,
      error: updateError,
      data: updatedEvent
    })

    if (updateError) {
      console.error("Erro ao atualizar evento:", updateError)
      return NextResponse.json(
        { success: false, error: "Erro ao atualizar evento", details: updateError },
        { status: 500 }
      )
    }

    // Atualizar associações da equipe
    if (validatedData.equipe_ids !== undefined) {
      // Remover associações existentes
      await supabase
        .from("event_equipe")
        .delete()
        .eq("event_id", id)

      // Adicionar novas associações
      if (validatedData.equipe_ids.length > 0) {
        const equipeAssociations = validatedData.equipe_ids.map(equipeId => ({
          event_id: id,
          equipe_id: equipeId,
          papel: validatedData.papeis[equipeId] || null
        }))

        const { error: equipeError } = await supabase
          .from("event_equipe")
          .insert(equipeAssociations)

        if (equipeError) {
          console.error("Erro ao associar equipe:", equipeError)
          // Não é um erro crítico
        }
      }
    }

    // Log de auditoria
    await logEventUpdate(
      id,
      currentEvent,
      updatedData,
      'system', // TODO: pegar usuário real quando implementar auth
      getUserAgent(request),
      getClientIP(request)
    )

    return NextResponse.json({
      success: true,
      data: updatedEvent,
      message: "Evento atualizado com sucesso"
    })

  } catch (error) {
    console.error("Erro na atualização de evento:", error)
    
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

// DELETE /api/events/[id] - Excluir evento
export async function DELETE(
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

    // Buscar dados do evento antes de excluir (para auditoria)
    const { data: eventToDelete, error: fetchError } = await supabase
      .from("events")
      .select("*")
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

    // Verificar se o evento pode ser excluído
    // (por exemplo, se há participantes confirmados)
    if (eventToDelete.current_participants && eventToDelete.current_participants > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Não é possível excluir evento com participantes confirmados",
          details: `Este evento possui ${eventToDelete.current_participants} participantes confirmados`
        },
        { status: 409 }
      )
    }

    // Excluir evento (as associações serão removidas automaticamente por CASCADE)
    const { error: deleteError } = await supabase
      .from("events")
      .delete()
      .eq("id", id)

    if (deleteError) {
      console.error("Erro ao excluir evento:", deleteError)
      return NextResponse.json(
        { success: false, error: "Erro ao excluir evento" },
        { status: 500 }
      )
    }

    // Log de auditoria
    await logEventDelete(
      id,
      eventToDelete,
      'system', // TODO: pegar usuário real quando implementar auth
      getUserAgent(request),
      getClientIP(request)
    )

    return NextResponse.json({
      success: true,
      message: "Evento excluído com sucesso"
    })

  } catch (error) {
    console.error("Erro na exclusão de evento:", error)
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
