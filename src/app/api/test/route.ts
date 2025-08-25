import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    console.log("Testing Supabase connection...")
    
    const supabase = await createClient()
    
    // Teste simples - verificar se a tabela events existe
    const { data, error, count } = await supabase
      .from("events")
      .select("*", { count: 'exact', head: true })
    
    if (error) {
      console.error("Supabase error:", error)
      return NextResponse.json({
        success: false,
        error: error.message,
        code: error.code,
        details: error.details
      }, { status: 500 })
    }
    
    console.log("Supabase connection successful! Events count:", count)
    
    return NextResponse.json({
      success: true,
      message: "Supabase connection successful",
      eventsCount: count,
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    console.error("Test API error:", error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 })
  }
}
