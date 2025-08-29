/**
 * Serviço para gerenciar reuniões e videoconferências
 */

import { Event, Meeting, EventMeeting } from '@/lib/types/events'
import { supabase } from '@/lib/supabase/client'

export interface MeetingPlatform {
  id: string
  name: string
  type: 'google_meet' | 'zoom' | 'teams' | 'custom'
  isEnabled: boolean
}

export interface MeetingInvitation {
  email: string
  name: string
  role: 'attendee' | 'presenter' | 'organizer'
}

export class MeetingService {
  /**
   * Lista plataformas de reunião disponíveis
   */
  static getMeetingPlatforms(): MeetingPlatform[] {
    return [
      {
        id: 'google_meet',
        name: 'Google Meet',
        type: 'google_meet',
        isEnabled: !!process.env.NEXT_PUBLIC_GOOGLE_WORKSPACE_ENABLED,
      },
      {
        id: 'zoom',
        name: 'Zoom',
        type: 'zoom',
        isEnabled: !!process.env.NEXT_PUBLIC_ZOOM_API_KEY,
      },
      {
        id: 'teams',
        name: 'Microsoft Teams',
        type: 'teams',
        isEnabled: !!process.env.NEXT_PUBLIC_TEAMS_ENABLED,
      },
      {
        id: 'custom',
        name: 'Link Personalizado',
        type: 'custom',
        isEnabled: true,
      },
    ]
  }

  /**
   * Cria uma reunião para o evento
   */
  static async createEventMeeting(
    event: Event,
    platform: 'google_meet' | 'zoom' | 'teams' | 'custom',
    options: {
      customLink?: string
      invitations?: MeetingInvitation[]
      recordingEnabled?: boolean
      waitingRoom?: boolean
    } = {}
  ): Promise<Meeting> {
    try {
      let meetingData: Partial<Meeting>

      switch (platform) {
        case 'google_meet':
          meetingData = await this.createGoogleMeetMeeting(event, options)
          break
        case 'zoom':
          meetingData = await this.createZoomMeeting(event, options)
          break
        case 'teams':
          meetingData = await this.createTeamsMeeting(event, options)
          break
        case 'custom':
          meetingData = await this.createCustomMeeting(event, options)
          break
        default:
          throw new Error('Plataforma de reunião não suportada')
      }

      // Salvar no banco de dados
      const { data: meeting, error } = await supabase
        .from('meetings')
        .insert({
          title: meetingData.title || event.titulo,
          platform: meetingData.platform || platform,
          meeting_url: meetingData.meeting_url,
          meeting_id: meetingData.meeting_id,
          password: meetingData.password,
          start_time: meetingData.start_time || event.data_inicio,
          end_time: meetingData.end_time || event.data_fim,
          timezone: meetingData.timezone || 'America/Sao_Paulo',
          recording_enabled: options.recordingEnabled || false,
          waiting_room: options.waitingRoom || false,
          settings: meetingData.settings || {},
          created_by: meetingData.created_by
        })
        .select()
        .single()

      if (error) {
        throw new Error(`Erro ao salvar reunião: ${error.message}`)
      }

      // Associar com o evento
      await this.associateMeetingWithEvent(event.id, meeting.id)

      // Enviar convites se especificado
      if (options.invitations && options.invitations.length > 0) {
        await this.sendMeetingInvitations(meeting.id, options.invitations)
      }

      return meeting
    } catch (error) {
      console.error('Erro ao criar reunião:', error)
      throw error
    }
  }

  /**
   * Cria reunião no Google Meet
   */
  private static async createGoogleMeetMeeting(
    event: Event,
    options: any
  ): Promise<Partial<Meeting>> {
    try {
      const response = await fetch('/api/google-meet/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          summary: event.titulo,
          description: event.descricao,
          startTime: event.data_inicio,
          endTime: event.data_fim,
          attendees: options.invitations?.map((inv: MeetingInvitation) => ({
            email: inv.email,
            displayName: inv.name,
          })) || [],
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Erro ao criar reunião no Google Meet')
      }

      const result = await response.json()

      return {
        title: event.titulo,
        platform: 'google_meet',
        meeting_url: result.meetingUrl,
        meeting_id: result.meetingId,
        start_time: event.data_inicio,
        end_time: event.data_fim,
        timezone: 'America/Sao_Paulo',
        settings: {
          calendar_event_id: result.calendarEventId,
          hangout_link: result.hangoutLink,
        },
      }
    } catch (error) {
      console.error('Erro ao criar Google Meet:', error)
      throw error
    }
  }

  /**
   * Cria reunião no Zoom
   */
  private static async createZoomMeeting(
    event: Event,
    options: any
  ): Promise<Partial<Meeting>> {
    try {
      const response = await fetch('/api/zoom/meetings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topic: event.titulo,
          type: 2, // Scheduled meeting
          start_time: event.data_inicio,
          duration: this.calculateDurationMinutes(event.data_inicio, event.data_fim),
          timezone: 'America/Sao_Paulo',
          agenda: event.descricao,
          settings: {
            host_video: true,
            participant_video: true,
            join_before_host: false,
            mute_upon_entry: true,
            waiting_room: options.waitingRoom || false,
            auto_recording: options.recordingEnabled ? 'cloud' : 'none',
          },
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Erro ao criar reunião no Zoom')
      }

      const result = await response.json()

      return {
        title: event.titulo,
        platform: 'zoom',
        meeting_url: result.join_url,
        meeting_id: result.id.toString(),
        password: result.password,
        start_time: event.data_inicio,
        end_time: event.data_fim,
        timezone: 'America/Sao_Paulo',
        settings: {
          host_url: result.start_url,
          meeting_number: result.id,
        },
      }
    } catch (error) {
      console.error('Erro ao criar Zoom:', error)
      throw error
    }
  }

  /**
   * Cria reunião no Microsoft Teams
   */
  private static async createTeamsMeeting(
    event: Event,
    options: any
  ): Promise<Partial<Meeting>> {
    try {
      const response = await fetch('/api/teams/meetings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subject: event.titulo,
          body: {
            contentType: 'HTML',
            content: event.descricao || '',
          },
          start: {
            dateTime: event.data_inicio,
            timeZone: 'America/Sao_Paulo',
          },
          end: {
            dateTime: event.data_fim,
            timeZone: 'America/Sao_Paulo',
          },
          attendees: options.invitations?.map((inv: MeetingInvitation) => ({
            emailAddress: {
              address: inv.email,
              name: inv.name,
            },
            type: inv.role === 'organizer' ? 'required' : 'optional',
          })) || [],
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Erro ao criar reunião no Teams')
      }

      const result = await response.json()

      return {
        title: event.titulo,
        platform: 'teams',
        meeting_url: result.onlineMeeting?.joinUrl,
        meeting_id: result.id,
        start_time: event.data_inicio,
        end_time: event.data_fim,
        timezone: 'America/Sao_Paulo',
        settings: {
          conference_id: result.onlineMeeting?.conferenceId,
          dial_in_url: result.onlineMeeting?.dialinUrl,
        },
      }
    } catch (error) {
      console.error('Erro ao criar Teams:', error)
      throw error
    }
  }

  /**
   * Cria reunião com link personalizado
   */
  private static async createCustomMeeting(
    event: Event,
    options: any
  ): Promise<Partial<Meeting>> {
    if (!options.customLink) {
      throw new Error('Link personalizado é obrigatório')
    }

    return {
      title: event.titulo,
      platform: 'custom',
      meeting_url: options.customLink,
      meeting_id: `custom_${Date.now()}`,
      start_time: event.data_inicio,
      end_time: event.data_fim,
      timezone: 'America/Sao_Paulo',
      settings: {
        custom_platform: true,
      },
    }
  }

  /**
   * Associa reunião com evento
   */
  private static async associateMeetingWithEvent(
    eventId: string,
    meetingId: string
  ): Promise<void> {
    const { error } = await supabase
      .from('events')
      .update({ meeting_id: meetingId })
      .eq('id', eventId)

    if (error) {
      throw new Error(`Erro ao associar reunião com evento: ${error.message}`)
    }
  }

  /**
   * Envia convites para a reunião
   */
  private static async sendMeetingInvitations(
    meetingId: string,
    invitations: MeetingInvitation[]
  ): Promise<void> {
    try {
      const response = await fetch('/api/meetings/invitations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          meetingId,
          invitations,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Erro ao enviar convites')
      }
    } catch (error) {
      console.error('Erro ao enviar convites:', error)
      throw error
    }
  }

  /**
   * Obtém detalhes da reunião
   */
  static async getMeeting(meetingId: string): Promise<Meeting | null> {
    try {
      const { data: meeting, error } = await supabase
        .from('meetings')
        .select('*')
        .eq('id', meetingId)
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          return null // Reunião não encontrada
        }
        throw new Error(`Erro ao buscar reunião: ${error.message}`)
      }

      return meeting
    } catch (error) {
      console.error('Erro ao buscar reunião:', error)
      throw error
    }
  }

  /**
   * Atualiza reunião
   */
  static async updateMeeting(
    meetingId: string,
    updates: Partial<Meeting>
  ): Promise<Meeting> {
    try {
      const { data: meeting, error } = await supabase
        .from('meetings')
        .update(updates)
        .eq('id', meetingId)
        .select()
        .single()

      if (error) {
        throw new Error(`Erro ao atualizar reunião: ${error.message}`)
      }

      return meeting
    } catch (error) {
      console.error('Erro ao atualizar reunião:', error)
      throw error
    }
  }

  /**
   * Exclui reunião
   */
  static async deleteMeeting(meetingId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('meetings')
        .delete()
        .eq('id', meetingId)

      if (error) {
        throw new Error(`Erro ao excluir reunião: ${error.message}`)
      }
    } catch (error) {
      console.error('Erro ao excluir reunião:', error)
      throw error
    }
  }

  /**
   * Calcula duração em minutos
   */
  private static calculateDurationMinutes(startTime?: string, endTime?: string): number {
    if (!startTime || !endTime) return 60 // Default 1 hora

    const start = new Date(startTime)
    const end = new Date(endTime)
    
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60))
  }

  /**
   * Obtém estatísticas da reunião
   */
  static async getMeetingStats(meetingId: string): Promise<{
    attendees: number
    duration: number
    recording_available: boolean
    chat_messages: number
  } | null> {
    try {
      const response = await fetch(`/api/meetings/${meetingId}/stats`)

      if (!response.ok) {
        return null
      }

      const result = await response.json()
      return result.stats
    } catch (error) {
      console.error('Erro ao obter estatísticas da reunião:', error)
      return null
    }
  }

  /**
   * Gera link de convite para a reunião
   */
  static generateInviteText(meeting: Meeting, event: Event): string {
    const eventDate = event.data_inicio ? new Date(event.data_inicio).toLocaleDateString('pt-BR') : 'Data a definir'
    const eventTime = event.hora_inicio || 'Horário a definir'
    
    return `
🎯 Você está convidado(a) para: ${event.titulo}

📅 Data: ${eventDate}
⏰ Horário: ${eventTime}
📍 Local: ${event.local || 'Online'}

🔗 Link da reunião: ${meeting.meeting_url}
${meeting.password ? `🔑 Senha: ${meeting.password}` : ''}

${event.descricao ? `📋 Descrição: ${event.descricao}` : ''}

Até lá! 👋
    `.trim()
  }
}
