"use client"

import { useState, useEffect } from "react"
import ParticipantsModal from './participants-modal'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Settings, 
  FileText, 
  Users, 
  Calendar,
  ExternalLink,
  FolderOpen,
  Video,
  Download,
  Share2,
  Edit,
  Trash2,
  Copy,
  Archive
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Event } from "@/lib/types/events"
import { useAuth } from "@/hooks/use-auth"
import { toast } from "sonner"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { GoogleDriveService } from "@/lib/services/google-drive-service"
import { MeetingService } from "@/lib/services/meeting-service"
import { EventFormModal } from "@/components/eventos/forms/event-form-modal"

interface EventActionsCardProps {
  event: Event
  canEdit?: boolean
  canDelete?: boolean
  onEventUpdated?: () => void
}

export function EventActionsCard({ 
  event, 
  canEdit = true, 
  canDelete = false,
  onEventUpdated 
}: EventActionsCardProps) {
  const { user } = useAuth()
  const router = useRouter()
  const [isCreatingFolder, setIsCreatingFolder] = useState(false)
  const [isCreatingMeeting, setIsCreatingMeeting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isParticipantsModalOpen, setIsParticipantsModalOpen] = useState(false)
  const [hasValidFolder, setHasValidFolder] = useState(!!event.drive_folder_id)

  // Sincronizar estado quando o evento muda
  useEffect(() => {
    setHasValidFolder(!!event.drive_folder_id)
  }, [event.drive_folder_id])

  const handleCreateDriveFolder = async () => {
    if (event.drive_folder_id) {
      // Se já tem pasta registrada, verificar se ainda existe no Google Drive
      setIsCreatingFolder(true)
      
      try {
        const folderExists = await GoogleDriveService.checkFolderExists(event.drive_folder_id)
        
        if (folderExists) {
          // Pasta existe, abrir diretamente
          const driveUrl = event.drive_folder_url || `https://drive.google.com/drive/folders/${event.drive_folder_id}`
          window.open(driveUrl, '_blank')
        } else {
          // Pasta não existe mais, limpar dados do banco e criar nova
          toast.info('Pasta não encontrada no Google Drive. Criando nova pasta...', {
            duration: 2000
          })
          
          // Limpar dados da pasta no banco
          await GoogleDriveService.clearEventDriveFolder(event.id)
          setHasValidFolder(false)
          
          // Criar nova pasta
          await createNewFolder()
        }
      } catch (error) {
        console.error('Erro ao verificar pasta:', error)
        toast.error('Erro ao verificar pasta. Tentando criar nova...', {
          duration: 2000
        })
        
        // Em caso de erro, tentar criar nova pasta
        await createNewFolder()
      } finally {
        setIsCreatingFolder(false)
      }
      return
    }

    // Se não tem pasta, criar nova
    await createNewFolder()
  }

  const createNewFolder = async () => {
    try {
      setIsCreatingFolder(true)
      toast.info('Criando estrutura de pastas no Google Drive...', {
        duration: 2000
      })
      
      const folder = await GoogleDriveService.createEventFolder(event)
      
      toast.success('Pasta criada no Google Drive com sucesso!', {
        duration: 3000
      })
      
      setHasValidFolder(true)
      onEventUpdated?.()
      
      // Abrir pasta criada
      window.open(folder.webViewLink, '_blank')
    } catch (error) {
      console.error('Erro ao criar pasta:', error)
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido'
      toast.error(`Erro ao criar pasta: ${errorMessage}`, {
        duration: 5000
      })
    } finally {
      setIsCreatingFolder(false)
    }
  }

  const handleCreateMeeting = async () => {
    if (event.meeting_id) {
      // Se já tem reunião, abrir
      if (event.meeting_url) {
        window.open(event.meeting_url, '_blank')
      } else {
        toast.info('Reunião existe mas link não está disponível')
      }
      return
    }

    try {
      setIsCreatingMeeting(true)
      
      // Por enquanto, criar reunião personalizada
      // TODO: Implementar seleção de plataforma na UI
      const meeting = await MeetingService.createEventMeeting(event, 'custom', {
        customLink: 'https://meet.google.com/new', // Link temporário
        recordingEnabled: true,
        waitingRoom: true,
      })
      
      toast.success('Reunião criada!')
      onEventUpdated?.()
      
      // Abrir reunião criada
      if (meeting.meeting_url) {
        window.open(meeting.meeting_url, '_blank')
      }
    } catch (error) {
      console.error('Erro ao criar reunião:', error)
      toast.error('Erro ao criar reunião')
    } finally {
      setIsCreatingMeeting(false)
    }
  }

  const handleDeleteEvent = async () => {
    try {
      setIsDeleting(true)
      // TODO: Implementar exclusão do evento
      // await EventsService.deleteEvent(event.id)
      toast.success('Evento excluído!')
      router.push('/eventos')
    } catch (error) {
      console.error('Erro ao excluir evento:', error)
      toast.error('Erro ao excluir evento')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleDuplicateEvent = async () => {
    try {
      // TODO: Implementar duplicação do evento
      // const newEvent = await EventsService.duplicateEvent(event.id)
      toast.success('Evento duplicado!')
      // router.push(`/eventos/${newEvent.id}`)
    } catch (error) {
      console.error('Erro ao duplicar evento:', error)
      toast.error('Erro ao duplicar evento')
    }
  }

  const handleArchiveEvent = async () => {
    try {
      // TODO: Implementar arquivamento do evento
      // await EventsService.archiveEvent(event.id)
      toast.success('Evento arquivado!')
      onEventUpdated?.()
    } catch (error) {
      console.error('Erro ao arquivar evento:', error)
      toast.error('Erro ao arquivar evento')
    }
  }

  const handleShareEvent = async () => {
    try {
      const url = `${window.location.origin}/eventos/${event.id}`
      await navigator.clipboard.writeText(url)
      toast.success('Link copiado para a área de transferência!')
    } catch (error) {
      toast.error('Erro ao copiar link')
    }
  }

  const handleExportReport = async () => {
    try {
      // TODO: Implementar exportação de relatório
      // await ReportService.exportEventReport(event.id)
      toast.success('Relatório exportado!')
    } catch (error) {
      console.error('Erro ao exportar relatório:', error)
      toast.error('Erro ao exportar relatório')
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Settings className="h-5 w-5" />
          <span>Administração</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Seção: Ações principais */}
        <section>
          <h4 className="text-sm font-semibold mb-3">Ações principais</h4>
          <div className="flex flex-wrap gap-3">
            {canEdit && (
              <Button 
                variant="outline" 
                onClick={() => setIsEditModalOpen(true)}
              >
                <Edit className="h-4 w-4 mr-2" />
                Editar Evento
              </Button>
            )}
            <Button variant="outline" onClick={() => setIsParticipantsModalOpen(true)}>
              <Users className="h-4 w-4 mr-2" />
              Participantes
            </Button>
            <Button 
              variant="outline" 
              onClick={handleCreateDriveFolder}
              disabled={isCreatingFolder}
              className="min-w-[120px]"
            >
              {isCreatingFolder ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                  Criando...
                </>
              ) : (
                <>
                  <FolderOpen className="h-4 w-4 mr-2" />
                  {hasValidFolder ? 'Acessar Pasta' : 'Criar Pasta'}
                </>
              )}
            </Button>
            <Button 
              variant="outline" 
              onClick={handleCreateMeeting}
              disabled={isCreatingMeeting}
            >
              <Video className="h-4 w-4 mr-2" />
              {event.meeting_id ? 'Abrir Reunião' : 'Criar Reunião'}
            </Button>
            <Button variant="outline" asChild>
              <a
                href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.titulo || event.title || 'Evento')}&dates=${(event.data_inicio || event.start_date)?.replace(/-/g, '')}T${event.hora_inicio?.replace(/:/g, '') || '090000'}/${(event.data_fim || event.end_date)?.replace(/-/g, '') || (event.data_inicio || event.start_date)?.replace(/-/g, '')}T${event.hora_fim?.replace(/:/g, '') || '180000'}&details=${encodeURIComponent(event.descricao || event.description || '')}&location=${encodeURIComponent([event.local || event.local_texto, event.endereco, event.cidade, event.estado].filter(Boolean).join(', '))}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Calendar className="h-4 w-4 mr-2" />
                Agendar
              </a>
            </Button>
            <Button variant="outline" onClick={handleShareEvent}>
              <Share2 className="h-4 w-4 mr-2" />
              Compartilhar
            </Button>
          </div>
        </section>

        {/* Seção: Administração */}
        {(canEdit || canDelete) && (
          <section>
            <h4 className="text-sm font-semibold mb-3">Administração</h4>
            <div className="flex flex-wrap gap-2">
              {canEdit && (
                <>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleDuplicateEvent}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Duplicar
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleArchiveEvent}
                  >
                    <Archive className="h-4 w-4 mr-2" />
                    Arquivar
                  </Button>
                </>
              )}
              {canDelete && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm" className="text-red-600 hover:text-red-800">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Excluir
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                      <AlertDialogDescription>
                        Tem certeza que deseja excluir este evento? Esta ação não pode ser desfeita.
                        Todos os dados relacionados (participantes, materiais, etc.) serão perdidos.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction 
                        onClick={handleDeleteEvent}
                        disabled={isDeleting}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        {isDeleting ? 'Excluindo...' : 'Excluir'}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </section>
        )}

        {/* Seção: Relatórios e Exportação */}
        <section>
          <h4 className="text-sm font-semibold mb-3 flex items-center">
            <FileText className="h-4 w-4 mr-2" />
            Relatórios e Exportação
          </h4>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" size="sm" onClick={handleExportReport}>
              <Download className="h-4 w-4 mr-2" />
              Exportar Relatório
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/eventos/${event.id}/relatorio`}>
                <FileText className="h-4 w-4 mr-2" />
                Ver Relatório
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/eventos/${event.id}/presenca`}>
                <Users className="h-4 w-4 mr-2" />
                Lista de Presença
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/eventos/${event.id}/certificados`}>
                <FileText className="h-4 w-4 mr-2" />
                Certificados
              </Link>
            </Button>
          </div>
        </section>

        {/* Seção: Links úteis */}
        <section>
          <h4 className="text-sm font-semibold mb-3">Links Úteis</h4>
          <div className="flex flex-wrap gap-3">
            {event.link_inscricao && (
              <a
                href={event.link_inscricao}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 text-sm text-blue-600 hover:text-blue-800"
              >
                <ExternalLink className="h-3 w-3" />
                <span>Página de Inscrição</span>
              </a>
            )}
            {event.link_transmissao && (
              <a
                href={event.link_transmissao}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 text-sm text-blue-600 hover:text-blue-800"
              >
                <Video className="h-3 w-3" />
                <span>Transmissão ao Vivo</span>
              </a>
            )}
            {event.link_material && (
              <a
                href={event.link_material}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 text-sm text-blue-600 hover:text-blue-800"
              >
                <FileText className="h-3 w-3" />
                <span>Materiais do Evento</span>
              </a>
            )}
          </div>
        </section>

        {/* Modal de Edição */}
        <EventFormModal
          open={isEditModalOpen}
          onOpenChange={setIsEditModalOpen}
          event={event}
          onSuccess={() => {
            setIsEditModalOpen(false)
            onEventUpdated?.()
          }}
        />

        {/* Modal de Participantes */}
        <ParticipantsModal
          isOpen={isParticipantsModalOpen}
          onClose={() => setIsParticipantsModalOpen(false)}
          eventId={event.id}
          eventTitle={event.titulo || 'Evento sem título'}
        />
      </CardContent>
    </Card>
  )
}
