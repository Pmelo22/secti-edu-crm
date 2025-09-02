import { google } from 'googleapis'
import { GoogleAuth } from './auth'

export interface DriveFolder {
  id: string
  name: string
  webViewLink: string
  createdTime: string
  parentId?: string
}

export interface DriveFile {
  id: string
  name: string
  mimeType: string
  webViewLink: string
  downloadLink?: string
  size?: string | null
  createdTime: string
  modifiedTime: string
}

export class GoogleDriveAPI {
  private static async getDriveInstance() {
    const auth = GoogleAuth.getOAuth2Client()
    
    // Renovar token se necessário
    try {
      const { credentials } = await auth.refreshAccessToken()
      auth.setCredentials(credentials)
    } catch (error) {
      console.error('Erro ao renovar token:', error)
    }
    
    return google.drive({ version: 'v3', auth })
  }

  /**
   * Cria uma nova pasta no Google Drive
   */
  static async createFolder(name: string, parentId?: string): Promise<DriveFolder> {
    try {
      const drive = await this.getDriveInstance()
      
      const fileMetadata = {
        name: name,
        mimeType: 'application/vnd.google-apps.folder',
        parents: parentId ? [parentId] : [process.env.GOOGLE_DRIVE_FOLDER_PARENT!]
      }

      const response = await drive.files.create({
        requestBody: fileMetadata,
        fields: 'id, name, webViewLink, createdTime, parents'
      })

      if (!response.data.id) {
        throw new Error('Erro ao criar pasta - ID não retornado')
      }

      // Tornar a pasta pública (compartilhada)
      await drive.permissions.create({
        fileId: response.data.id,
        requestBody: {
          role: 'reader',
          type: 'anyone'
        }
      })

      return {
        id: response.data.id,
        name: response.data.name || name,
        webViewLink: response.data.webViewLink || `https://drive.google.com/drive/folders/${response.data.id}`,
        createdTime: response.data.createdTime || new Date().toISOString(),
        parentId: response.data.parents?.[0]
      }
    } catch (error) {
      console.error('Erro ao criar pasta no Google Drive:', error)
      throw new Error(`Erro ao criar pasta: ${error instanceof Error ? error.message : 'Erro desconhecido'}`)
    }
  }

  /**
   * Busca informações de uma pasta específica
   */
  static async getFolder(folderId: string): Promise<DriveFolder> {
    try {
      const drive = await this.getDriveInstance()
      
      const response = await drive.files.get({
        fileId: folderId,
        fields: 'id, name, webViewLink, createdTime, parents'
      })

      return {
        id: response.data.id!,
        name: response.data.name!,
        webViewLink: response.data.webViewLink!,
        createdTime: response.data.createdTime!,
        parentId: response.data.parents?.[0]
      }
    } catch (error) {
      console.error('Erro ao buscar pasta:', error)
      throw new Error(`Erro ao buscar pasta: ${error instanceof Error ? error.message : 'Erro desconhecido'}`)
    }
  }

  /**
   * Lista arquivos dentro de uma pasta
   */
  static async listFiles(folderId: string): Promise<DriveFile[]> {
    try {
      const drive = await this.getDriveInstance()
      
      const response = await drive.files.list({
        q: `'${folderId}' in parents and trashed=false`,
        fields: 'files(id, name, mimeType, webViewLink, size, createdTime, modifiedTime)',
        orderBy: 'name'
      })

      return response.data.files?.map(file => ({
        id: file.id!,
        name: file.name!,
        mimeType: file.mimeType!,
        webViewLink: file.webViewLink!,
        size: file.size,
        createdTime: file.createdTime!,
        modifiedTime: file.modifiedTime!
      })) || []
    } catch (error) {
      console.error('Erro ao listar arquivos:', error)
      throw new Error(`Erro ao listar arquivos: ${error instanceof Error ? error.message : 'Erro desconhecido'}`)
    }
  }

  /**
   * Faz upload de um arquivo
   */
  static async uploadFile(
    fileName: string, 
    fileBuffer: Buffer, 
    mimeType: string, 
    parentId: string
  ): Promise<DriveFile> {
    try {
      const drive = await this.getDriveInstance()
      
      const fileMetadata = {
        name: fileName,
        parents: [parentId]
      }

      const media = {
        mimeType: mimeType,
        body: Buffer.from(fileBuffer)
      }

      const response = await drive.files.create({
        requestBody: fileMetadata,
        media: media,
        fields: 'id, name, mimeType, webViewLink, size, createdTime, modifiedTime'
      })

      // Tornar o arquivo público
      await drive.permissions.create({
        fileId: response.data.id!,
        requestBody: {
          role: 'reader',
          type: 'anyone'
        }
      })

      return {
        id: response.data.id!,
        name: response.data.name!,
        mimeType: response.data.mimeType!,
        webViewLink: response.data.webViewLink!,
        size: response.data.size || null,
        createdTime: response.data.createdTime!,
        modifiedTime: response.data.modifiedTime!
      }
    } catch (error) {
      console.error('Erro ao fazer upload:', error)
      throw new Error(`Erro ao fazer upload: ${error instanceof Error ? error.message : 'Erro desconhecido'}`)
    }
  }

  /**
   * Deleta um arquivo ou pasta
   */
  static async deleteFile(fileId: string): Promise<void> {
    try {
      const drive = await this.getDriveInstance()
      
      await drive.files.delete({
        fileId: fileId
      })
    } catch (error) {
      console.error('Erro ao deletar arquivo:', error)
      throw new Error(`Erro ao deletar arquivo: ${error instanceof Error ? error.message : 'Erro desconhecido'}`)
    }
  }

  /**
   * Compartilha uma pasta/arquivo
   */
  static async shareFile(fileId: string, type: 'anyone' | 'domain' = 'anyone'): Promise<string> {
    try {
      const drive = await this.getDriveInstance()
      
      await drive.permissions.create({
        fileId: fileId,
        requestBody: {
          role: 'reader',
          type: type
        }
      })

      const file = await drive.files.get({
        fileId: fileId,
        fields: 'webViewLink'
      })

      return file.data.webViewLink!
    } catch (error) {
      console.error('Erro ao compartilhar arquivo:', error)
      throw new Error(`Erro ao compartilhar arquivo: ${error instanceof Error ? error.message : 'Erro desconhecido'}`)
    }
  }

  /**
   * Cria estrutura de pastas para evento
   */
  static async createEventStructure(eventName: string, eventDate: string): Promise<{
    mainFolder: DriveFolder,
    subFolders: DriveFolder[]
  }> {
    try {
      // Criar pasta principal do evento
      const folderName = `EVENTO - ${eventDate} - ${eventName}`
      const mainFolder = await this.createFolder(folderName)

      // Criar subpastas
      const subFolderNames = [
        'Fotos',
        'Documentos',
        'Apresentações',
        'Certificados'
      ]

      const subFolders: DriveFolder[] = []
      
      for (const subFolderName of subFolderNames) {
        try {
          const subFolder = await this.createFolder(subFolderName, mainFolder.id)
          subFolders.push(subFolder)
        } catch (error) {
          console.error(`Erro ao criar subpasta ${subFolderName}:`, error)
        }
      }

      return {
        mainFolder,
        subFolders
      }
    } catch (error) {
      console.error('Erro ao criar estrutura do evento:', error)
      throw error
    }
  }
}
