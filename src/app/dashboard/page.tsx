"use client"

import { Suspense, lazy } from "react"
import { Card } from "@/components/ui/card"
import { LazySection } from "@/components/ui/lazy-loader"
import { CalendarIcon, MapPinIcon } from "@/components/ui/custom-icons"

// Lazy loading de componentes pesados
const FullCalendarComponent = lazy(() => 
  import("@/components/dashboard/full-calendar")
)

const RealMap = lazy(() => 
  import("@/components/dashboard/real-map")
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
        {/* Professional Calendar - Full Width com lazy loading */}
        <LazySection 
          className="mb-8"
          loadingText="Carregando calendário de eventos..."
        >
          <Card className="p-6 bg-white/80 backdrop-blur-sm border-0 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <CalendarIcon className="h-11 w-11" />
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Calendário de Eventos</h2>
                  <p className="text-sm text-gray-500">Gerencie seus eventos com visualizações profissionais</p>
                </div>
              </div>
            </div>
            
            <Suspense fallback={<div className="h-96 bg-gray-100 rounded-xl animate-pulse"></div>}>
              <FullCalendarComponent />
            </Suspense>
          </Card>
        </LazySection>

        {/* Interactive Map Section com lazy loading */}
        <LazySection loadingText="Carregando mapa interativo...">
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl overflow-hidden">
            <div className="p-6 pb-4">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <MapPinIcon className="h-11 w-11" />
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">Mapa de Eventos</h2>
                    <p className="text-sm text-gray-500">Localização dos eventos em São Luís - MA</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="px-6 pb-6">
              <Suspense fallback={<div className="h-96 bg-gray-100 rounded-2xl animate-pulse"></div>}>
                <RealMap />
              </Suspense>
            </div>
          </Card>
        </LazySection>
      </div>
    </div>
  )
}
