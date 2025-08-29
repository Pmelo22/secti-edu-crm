/**
 * Serviço para integração com Google Drive
 */

import { Event } from '@/lib/types/events'

export interface DriveFolder {
  id: string
  name: string
  webViewLink: string
  createdTime: string
}

export interface DriveFile {
  id: string
  name: string
  mimeType: string
  webViewLink: string
  downloadLink?: string
  size?: string
  createdTime: string
  modifiedTime: string
}

export class GoogleDriveService {
  private static readonly FOLDER_MIME_TYPE = 'application/vnd.google-apps.folder'
  
  /**
   * Cria uma pasta no Google Drive para o evento
   */
  static async createEventFolder(event: Event): Promise<DriveFolder> {
    try {
      // Formatar nome da pasta: "EVENTO - [Data] - [Nome do Evento]"
      const eventDate = event.data_inicio ? new Date(event.data_inicio).toLocaleDateString('pt-BR') : 'Sem Data'
      const folderName = `EVENTO - ${eventDate} - ${event.titulo}`
      
      const response = await fetch('/api/google-drive/folders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: folderName,
          eventId: event.id,
          description: `Pasta automaticamente criada para o evento: ${event.titulo}`
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Erro ao criar pasta no Google Drive')
      }

      const result = await response.json()
      
      // Atualizar o evento com o ID da pasta
      await this.updateEventDriveFolder(event.id, result.folder.id)
      
      return result.folder
    } catch (error) {
      console.error('Erro ao criar pasta no Google Drive:', error)
      throw error
    }
  }

  /**
   * Obtém informações da pasta do evento
   */
  static async getEventFolder(folderId: string): Promise<DriveFolder> {
    try {
      const response = await fetch(`/api/google-drive/folders/${folderId}`)

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Erro ao buscar pasta no Google Drive')
      }

      const result = await response.json()
      return result.folder
    } catch (error) {
      console.error('Erro ao buscar pasta no Google Drive:', error)
      throw error
    }
  }

  /**
   * Lista arquivos da pasta do evento
   */
  static async listEventFiles(folderId: string): Promise<DriveFile[]> {
    try {
      const response = await fetch(`/api/google-drive/folders/${folderId}/files`)

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Erro ao listar arquivos')
      }

      const result = await response.json()
      return result.files
    } catch (error) {
      console.error('Erro ao listar arquivos:', error)
      throw error
    }
  }

  /**
   * Faz upload de um arquivo para a pasta do evento
   */
  static async uploadFile(folderId: string, file: File): Promise<DriveFile> {
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folderId', folderId)

      const response = await fetch('/api/google-drive/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Erro ao fazer upload do arquivo')
      }

      const result = await response.json()
      return result.file
    } catch (error) {
      console.error('Erro ao fazer upload:', error)
      throw error
    }
  }

  /**
   * Remove um arquivo da pasta
   */
  static async deleteFile(fileId: string): Promise<void> {
    try {
      const response = await fetch(`/api/google-drive/files/${fileId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Erro ao deletar arquivo')
      }
    } catch (error) {
      console.error('Erro ao deletar arquivo:', error)
      throw error
    }
  }

  /**
   * Cria uma estrutura de pastas padrão para o evento
   */
  static async createEventFolderStructure(parentFolderId: string): Promise<DriveFolder[]> {
    try {
      const subfolders = [
        'Materiais Didáticos',
        'Apresentações',
        'Documentos',
        'Fotos',
        'Vídeos',
        'Lista de Presença',
        'Certificados',
        'Avaliações'
      ]

      const createdFolders: DriveFolder[] = []

      for (const folderName of subfolders) {
        const response = await fetch('/api/google-drive/folders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: folderName,
            parentId: parentFolderId,
          }),
        })

        if (response.ok) {
          const result = await response.json()
          createdFolders.push(result.folder)
        }
      }

      return createdFolders
    } catch (error) {
      console.error('Erro ao criar estrutura de pastas:', error)
      throw error
    }
  }

  /**
   * Gera um link público para a pasta
   */
  static async shareFolder(folderId: string, type: 'anyone' | 'domain' = 'domain'): Promise<string> {
    try {
      const response = await fetch(`/api/google-drive/folders/${folderId}/share`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Erro ao compartilhar pasta')
      }

      const result = await response.json()
      return result.webViewLink
    } catch (error) {
      console.error('Erro ao compartilhar pasta:', error)
      throw error
    }
  }

  /**
   * Atualiza o evento com o ID da pasta do Google Drive
   */
  private static async updateEventDriveFolder(eventId: string, folderId: string): Promise<void> {
    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          drive_folder_id: folderId,
        }),
      })

      if (!response.ok) {
        throw new Error('Erro ao atualizar evento com ID da pasta')
      }
    } catch (error) {
      console.error('Erro ao atualizar evento:', error)
      // Não relançar o erro para não impedir a criação da pasta
    }
  }

  /**
   * Gera templates de documentos para o evento
   */
  static async createEventTemplates(folderId: string, event: Event): Promise<DriveFile[]> {
    try {
      const templates = [
        {
          name: 'Lista de Presença',
          type: 'attendance',
        },
        {
          name: 'Avaliação do Evento',
          type: 'evaluation',
        },
        {
          name: 'Relatório Final',
          type: 'report',
        }
      ]

      const createdFiles: DriveFile[] = []

      for (const template of templates) {
        const response = await fetch('/api/google-drive/templates', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            templateType: template.type,
            fileName: template.name,
            folderId,
            eventData: {
              title: event.titulo,
              date: event.data_inicio,
              location: event.local || 'Online',
            },
          }),
        })

        if (response.ok) {
          const result = await response.json()
          createdFiles.push(result.file)
        }
      }

      return createdFiles
    } catch (error) {
      console.error('Erro ao criar templates:', error)
      throw error
    }
  }

  /**
   * Obtém estatísticas de uso da pasta
   */
  static async getFolderStats(folderId: string): Promise<{
    totalFiles: number
    totalSize: number
    lastModified: string
    fileTypes: Record<string, number>
  }> {
    try {
      const response = await fetch(`/api/google-drive/folders/${folderId}/stats`)

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Erro ao obter estatísticas')
      }

      const result = await response.json()
      return result.stats
    } catch (error) {
      console.error('Erro ao obter estatísticas:', error)
      throw error
    }
  }
}
