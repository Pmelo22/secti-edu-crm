"use server"

import { createClient } from "@/lib/supabase/server"
import { isSupabaseConfigured } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export interface EventFormData {
  title: string
  description?: string
  event_type: string
  category_id?: string
  start_date: string
  end_date: string
  location?: string
  is_online: boolean
  online_link?: string
  max_participants?: number
  price: number
  status: string
  instructor_name?: string
  instructor_email?: string
  instructor_bio?: string
  requirements?: string
  materials?: string
  certificate_available: boolean
}

export async function createEvent(prevState: any, formData: FormData) {
  try {
    // Preparar dados do evento para envio via API
    const eventData = {
      title: formData.get("title") as string,
      description: (formData.get("description") as string) || "",
      event_type: formData.get("event_type") as string,
      category_id: (formData.get("category_id") as string) || null,
      start_date: new Date(formData.get("start_date") as string).toISOString(),
      end_date: new Date(formData.get("end_date") as string).toISOString(),
      turno: (formData.get("turno") as string) || "MANHA",
      cidade: (formData.get("cidade") as string) || "São Paulo",
      location: (formData.get("location") as string) || "",
      local_texto: (formData.get("local_texto") as string) || "",
      is_online: formData.get("is_online") === "on",
      online_link: (formData.get("online_link") as string) || "",
      max_participants: formData.get("max_participants")
        ? parseInt(formData.get("max_participants") as string)
        : null,
      price: parseFloat(formData.get("price") as string) || 0,
      status: (formData.get("status") as string) || "PENDENTE",
      instructor_name: (formData.get("instructor_name") as string) || "",
      instructor_email: (formData.get("instructor_email") as string) || "",
      certificate_available: formData.get("certificate_available") === "on",
      notas: "",
      equipe_ids: [],
      papeis: {}
    }

    // Validate required fields antes de enviar
    if (!eventData.title || !eventData.event_type || !eventData.start_date || !eventData.end_date) {
      return { error: "Campos obrigatórios não preenchidos" }
    }

    // Validate dates
    if (new Date(eventData.start_date) >= new Date(eventData.end_date)) {
      return { error: "A data de início deve ser anterior à data de término" }
    }

    // Enviar para API
    const response = await fetch('/api/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventData)
    })

    const result = await response.json()

    if (!response.ok) {
      console.error("API Error:", result)
      return { error: result.error || "Erro ao criar evento" }
    }

    revalidatePath("/dashboard")
    return { success: "Evento criado com sucesso!" }
    
  } catch (error) {
    console.error("Error creating event:", error)
    return { error: "Erro inesperado ao criar evento" }
  }
}

export async function updateEvent(eventId: string, prevState: any, formData: FormData) {
  const supabase = await createClient()

  try {
    const eventData: Partial<EventFormData> = {
      title: formData.get("title") as string,
      description: (formData.get("description") as string) || undefined,
      event_type: formData.get("event_type") as string,
      category_id: (formData.get("category_id") as string) || undefined,
      start_date: formData.get("start_date") as string,
      end_date: formData.get("end_date") as string,
      location: (formData.get("location") as string) || undefined,
      is_online: formData.get("is_online") === "true",
      online_link: (formData.get("online_link") as string) || undefined,
      max_participants: formData.get("max_participants")
        ? Number.parseInt(formData.get("max_participants") as string)
        : undefined,
      price: Number.parseFloat(formData.get("price") as string) || 0,
      status: formData.get("status") as string,
      instructor_name: (formData.get("instructor_name") as string) || undefined,
      instructor_email: (formData.get("instructor_email") as string) || undefined,
      instructor_bio: (formData.get("instructor_bio") as string) || undefined,
      requirements: (formData.get("requirements") as string) || undefined,
      materials: (formData.get("materials") as string) || undefined,
      certificate_available: formData.get("certificate_available") === "true",
    }

    // Validate required fields
    if (!eventData.title || !eventData.event_type || !eventData.start_date || !eventData.end_date) {
      return { error: "Campos obrigatórios não preenchidos" }
    }

    // Validate dates
    if (new Date(eventData.start_date) >= new Date(eventData.end_date)) {
      return { error: "A data de início deve ser anterior à data de término" }
    }

    const { error } = await supabase
      .from("educational_events")
      .update(eventData)
      .eq("id", eventId)

    if (error) {
      console.error("Error updating event:", error)
      return { error: "Erro ao atualizar evento: " + error.message }
    }

    revalidatePath("/dashboard")
    return { success: "Evento atualizado com sucesso!" }
  } catch (error) {
    console.error("Error updating event:", error)
    return { error: "Erro inesperado ao atualizar evento" }
  }
}

export async function deleteEvent(eventId: string) {
  const supabase = await createClient()

  try {
    const { error } = await supabase.from("educational_events").delete().eq("id", eventId)

    if (error) {
      console.error("Error deleting event:", error)
      return { error: "Erro ao excluir evento: " + error.message }
    }

    revalidatePath("/dashboard")
    return { success: "Evento excluído com sucesso!" }
  } catch (error) {
    console.error("Error deleting event:", error)
    return { error: "Erro inesperado ao excluir evento" }
  }
}

export async function getEventCategories() {
  if (!isSupabaseConfigured) {
    console.log("Using mock categories data")
    return [
      { id: "1", name: "Programação", color: "blue" },
      { id: "2", name: "Tecnologia", color: "green" },
      { id: "3", name: "Design", color: "purple" },
      { id: "4", name: "Marketing", color: "orange" }
    ]
  }

  const supabase = await createClient()

  const { data, error } = await supabase.from("event_categories").select("*").order("name")

  if (error) {
    console.log("Database not setup yet, using mock categories data. Error:", error.message)
    return [
      { id: "1", name: "Programação", color: "blue" },
      { id: "2", name: "Tecnologia", color: "green" },
    ]
  }

  return data || []
}
