/**
 * Serviço para integração com Google Drive
 * Este serviço faz chamadas para as APIs REST e não importa googleapis diretamente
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
   * Cria uma pasta no Google Drive para o evento usando as APIs REST
   */
  static async createEventFolder(event: Event): Promise<DriveFolder> {
    try {
      // Obter nome do evento (priorizar title, depois titulo)
      const eventName = event.title || event.titulo || 'Evento Sem Nome'
      
      // Obter data do evento (priorizar start_date, depois data_inicio)
      const eventDateStr = event.start_date || event.data_inicio
      let eventDate = 'Sem Data'
      
      if (eventDateStr) {
        try {
          eventDate = new Date(eventDateStr).toLocaleDateString('pt-BR')
        } catch (error) {
          console.warn('Erro ao formatar data:', eventDateStr)
          eventDate = 'Data Inválida'
        }
      }

      console.log('Dados do evento para criação da pasta:', {
        eventName,
        eventDate,
        eventId: event.id,
        originalEvent: {
          title: event.title,
          titulo: event.titulo,
          start_date: event.start_date,
          data_inicio: event.data_inicio
        }
      })
      
      // Usar a API REST para criar estrutura
      const response = await fetch('/api/google-drive/create-event-structure', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eventName: eventName,
          eventDate: eventDate,
          eventId: event.id
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Erro ao criar pasta no Google Drive')
      }

      const result = await response.json()
      
      // Atualizar o evento com o ID e URL da pasta
      await this.updateEventDriveFolder(event.id, result.mainFolder.id, result.mainFolder.webViewLink)
      
      return result.mainFolder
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
   * Verifica se a pasta ainda existe no Google Drive
   */
  static async checkFolderExists(folderId: string): Promise<boolean> {
    try {
      await this.getEventFolder(folderId)
      return true
    } catch (error) {
      // Se a pasta não existir, retorna false
      return false
    }
  }

  /**
   * Remove os dados da pasta do Google Drive do evento
   */
  static async clearEventDriveFolder(eventId: string): Promise<void> {
    try {
      const response = await fetch(`/api/events/${eventId}/drive-folder`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          drive_folder_id: null,
          drive_folder_url: null
        }),
      })

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Erro ao limpar dados da pasta:', errorText);
        return;
      }

      console.log('Dados da pasta removidos do evento:', eventId);
    } catch (error) {
      console.error('Erro ao limpar dados da pasta:', error)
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
        'Fotos',
        'Documentos',
        'Apresentações',
        'Certificados'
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
   * Atualiza o evento com o ID da pasta do Google Drive (versão simplificada)
   */
  private static async updateEventDriveFolder(eventId: string, folderId: string, folderUrl?: string): Promise<void> {
    try {
      // Fazer uma atualização direta no banco usando apenas os campos do Google Drive
      // Vou criar uma rota específica para isso
      console.log('Tentando atualizar evento com dados do Google Drive:', {
        eventId,
        folderId,
        folderUrl
      });

      const updateData = {
        drive_folder_id: folderId,
        drive_folder_url: folderUrl || ''
      };

      // Usar uma rota PATCH específica para campos do Google Drive
      const response = await fetch(`/api/events/${eventId}/drive-folder`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      })

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Erro na resposta da API:', {
          status: response.status,
          statusText: response.statusText,
          body: errorText
        });
        
        try {
          const errorData = JSON.parse(errorText);
          console.error('Erro detalhado da API ao atualizar evento:', errorData);
        } catch (parseError) {
          console.error('Erro ao fazer parse da resposta de erro:', parseError);
        }
        
        // Não relançar o erro para não impedir a criação da pasta
        return;
      }

      const result = await response.json();
      console.log('Evento atualizado com sucesso:', result);
      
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
