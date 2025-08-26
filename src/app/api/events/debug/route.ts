import { NextRequest, NextResponse } from "next/server"
import { eventSchema } from "@/lib/validations/schemas"
import { z } from "zod"

// POST /api/events/debug - Testar validação sem salvar
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    console.log('=== DEBUG ENDPOINT ===')
    console.log('Dados recebidos:', JSON.stringify(body, null, 2))
    
    try {
      const validatedData = eventSchema.parse(body)
      console.log('Validação bem-sucedida!')
      console.log('Dados validados:', JSON.stringify(validatedData, null, 2))
      
      return NextResponse.json({
        success: true,
        message: "Dados válidos",
        validatedData
      })
    } catch (validationError) {
      console.error('Erro de validação:', validationError)
      
      if (validationError instanceof z.ZodError) {
        console.log('Detalhes dos erros:')
        validationError.errors.forEach((error, index) => {
          console.log(`Erro ${index + 1}:`, {
            path: error.path,
            message: error.message,
            code: error.code
          })
        })
        
        return NextResponse.json({
          success: false,
          error: "Dados inválidos",
          details: validationError.errors
        }, { status: 400 })
      }
      
      throw validationError
    }
  } catch (error) {
    console.error('Erro geral:', error)
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
