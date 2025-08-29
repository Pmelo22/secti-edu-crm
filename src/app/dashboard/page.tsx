"use client"

import { Suspense, lazy } from "react"
import { Card } from "@/components/ui/card"
import { LazySection } from "@/components/ui/lazy-loader"
import { CalendarIcon, MapPinIcon } from "@/components/ui/custom-icons"

// Lazy loading de componentes pesados
const WeeklyCalendar = lazy(() => 
  import("@/components/dashboard/weekly-calendar")
)

const ImprovedMap = lazy(() => 
  import("@/components/dashboard/improved-map")
)

// Componente de loading otimizado
function CalendarSkeleton() {
  return (
    <Card className="p-6 bg-white/80 backdrop-blur-sm border-0 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="h-11 w-11 bg-gray-200 rounded animate-pulse"></div>
          <div>
            <div className="h-5 bg-gray-200 rounded w-40 mb-2 animate-pulse"></div>
            <div className="h-3 bg-gray-100 rounded w-60 animate-pulse"></div>
          </div>
        </div>
      </div>
      <div className="h-96 bg-gray-100 rounded-xl animate-pulse"></div>
    </Card>
  )
}

function MapSkeleton() {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl overflow-hidden">
      <div className="p-6 pb-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="h-11 w-11 bg-gray-200 rounded animate-pulse"></div>
            <div>
              <div className="h-5 bg-gray-200 rounded w-32 mb-2 animate-pulse"></div>
              <div className="h-3 bg-gray-100 rounded w-48 animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
      <div className="px-6 pb-6">
        <div className="h-96 bg-gray-100 rounded-2xl animate-pulse"></div>
      </div>
    </Card>
  )
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-6 py-8">
        {/* Professional Calendar - Semana Atual com lazy loading */}
        <LazySection 
          className="mb-8"
          loadingText="Carregando calendário semanal..."
        >
          <Card className="p-6 bg-white/80 backdrop-blur-sm border-0 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <CalendarIcon className="h-11 w-11" />
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Calendário da Semana</h2>
                  <p className="text-sm text-gray-500">Eventos da semana atual (Segunda a Domingo)</p>
                </div>
              </div>
            </div>
            
            <Suspense fallback={<div className="h-96 bg-gray-100 rounded-xl animate-pulse"></div>}>
              <WeeklyCalendar />
            </Suspense>
          </Card>
        </LazySection>

        {/* Interactive Map Section com clustering */}
        <LazySection loadingText="Carregando mapa interativo com agrupamento...">
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl overflow-hidden">
            <div className="p-6 pb-4">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <MapPinIcon className="h-11 w-11" />
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">Mapa de Eventos</h2>
                    <p className="text-sm text-gray-500">Localização dos eventos com agrupamento inteligente</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="px-6 pb-6">
              <Suspense fallback={<div className="h-96 bg-gray-100 rounded-2xl animate-pulse"></div>}>
                <ImprovedMap />
              </Suspense>
            </div>
          </Card>
        </LazySection>
      </div>
    </div>
  )
}
