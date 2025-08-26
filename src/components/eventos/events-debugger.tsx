"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function EventsDebugger() {
  const [debugging, setDebugging] = useState(false)
  const [debugInfo, setDebugInfo] = useState<any>(null)

  const runDebug = async () => {
    setDebugging(true)
    try {
      // Buscar categorias
      const categoriesResponse = await fetch('/api/categories')
      const categoriesData = await categoriesResponse.json()

      // Buscar eventos
      const eventsResponse = await fetch('/api/events')
      const eventsData = await eventsResponse.json()

      // Analisar dados
      const eventsWithCategories = eventsData.data?.filter((e: any) => e.category_id) || []
      const eventsWithoutCategories = eventsData.data?.filter((e: any) => !e.category_id) || []

      setDebugInfo({
        categories: categoriesData,
        totalEvents: eventsData.data?.length || 0,
        eventsWithCategories: eventsWithCategories.length,
        eventsWithoutCategories: eventsWithoutCategories.length,
        sampleEventWithCategory: eventsWithCategories[0] || null,
        sampleEventWithoutCategory: eventsWithoutCategories[0] || null
      })
    } catch (error) {
      console.error('Debug error:', error)
    } finally {
      setDebugging(false)
    }
  }

  return (
    <Card className="m-4">
      <CardHeader>
        <CardTitle>Events & Categories Debugger</CardTitle>
        <Button onClick={runDebug} disabled={debugging}>
          {debugging ? 'Analisando...' : 'Analisar Dados'}
        </Button>
      </CardHeader>
      {debugInfo && (
        <CardContent>
          <pre className="text-xs bg-gray-100 p-4 rounded overflow-auto">
            {JSON.stringify(debugInfo, null, 2)}
          </pre>
        </CardContent>
      )}
    </Card>
  )
}
