import { google } from 'googleapis'

export class GoogleAuth {
  private static oauth2Client: any = null

  static getOAuth2Client() {
    if (!this.oauth2Client) {
      this.oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID || process.env.GOOGLE_DRIVE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET || process.env.GOOGLE_DRIVE_CLIENT_SECRET,
        process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/api/auth/google-calendar/callback'
      )
      
      // Se temos um refresh token, configurar automaticamente
      if (process.env.GOOGLE_DRIVE_REFRESH_TOKEN) {
        this.oauth2Client.setCredentials({
          refresh_token: process.env.GOOGLE_DRIVE_REFRESH_TOKEN
        })
      }
    }
    return this.oauth2Client
  }

  static getAuthUrl() {
    const oauth2Client = this.getOAuth2Client()
    
    const scopes = [
      'https://www.googleapis.com/auth/drive.file',
      'https://www.googleapis.com/auth/drive.readonly',
      'https://www.googleapis.com/auth/drive.metadata.readonly'
    ]

    const url = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent'
    })

    return url
  }

  static async getTokenFromCode(code: string) {
    const oauth2Client = this.getOAuth2Client()
    const { tokens } = await oauth2Client.getToken(code)
    oauth2Client.setCredentials(tokens)
    return tokens
  }

  static setCredentials(tokens: any) {
    const oauth2Client = this.getOAuth2Client()
    oauth2Client.setCredentials(tokens)
    return oauth2Client
  }

  static async refreshAccessToken(refreshToken: string) {
    const oauth2Client = this.getOAuth2Client()
    oauth2Client.setCredentials({ refresh_token: refreshToken })
    
    try {
      const { credentials } = await oauth2Client.refreshAccessToken()
      oauth2Client.setCredentials(credentials)
      return credentials
    } catch (error) {
      console.error('Erro ao renovar token:', error)
      throw error
    }
  }
}
