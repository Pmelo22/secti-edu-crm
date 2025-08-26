"use client"

import { MapPin } from "lucide-react"
import { Card } from "@/components/ui/card"
import { useState, useEffect, useRef, useCallback, useMemo } from "react"
import { useEventsCache } from "@/hooks/use-events-cache"
import { getCategoryIcon, getCategoryIconSvgPath } from "@/lib/categories"
import { type Event } from "@/lib/types/events"

// Coordenadas reais de São Luís, MA
const SAO_LUIS_CENTER = [-44.3068, -2.5307]

// Mapeamento de locais para coordenadas reais (memoizado)
const LOCATION_COORDINATES: { [key: string]: [number, number] } = {
  "UFMA": [-44.3091, -2.5566], // UFMA Campus Bacanga
  "IFMA": [-44.2619, -2.5440], // IFMA Monte Castelo
  "SENAI": [-44.2756, -2.5298], // SENAI São Luís
  "Renascença": [-44.2282, -2.4987], // Shopping Renascença
  "Cohama": [-44.2845, -2.5089], // Cohama
  "Calhau": [-44.2423, -2.4932], // Calhau
  "Turu": [-44.3234, -2.4856], // Turu
  "UEMA": [-44.3201, -2.4892], // UEMA Turu
  "Centro": [-44.3068, -2.5307], // Centro de São Luís
}

// Função para obter coordenadas de um evento (memoizada)
const getEventCoordinates = (
  event: {
    latitude?: number | null
    longitude?: number | null
    local_texto?: string
    [key: string]: any
  }
): [number, number] | null => {
  // Primeiro, tenta usar as coordenadas do banco de dados
  if (event.latitude != null && event.longitude != null) {
    return [event.longitude, event.latitude] // MapLibre usa [lng, lat]
  }
  
  // Fallback: busca por palavras-chave no local_texto
  const location = event.local_texto?.toLowerCase() || ""
  
  for (const [key, coords] of Object.entries(LOCATION_COORDINATES)) {
    if (location.includes(key.toLowerCase())) {
      return coords
    }
  }
  
  // Se não encontrar coordenadas específicas, não exibe no mapa
  return null
}

declare global {
  interface Window {
    maplibregl: any
  }
}

export function RealMap() {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<any>(null)
  const markersRef = useRef<any[]>([])
  const { events, loading } = useEventsCache()
  const [mapLibreLoaded, setMapLibreLoaded] = useState(false)
  const [mapError, setMapError] = useState(false)

  // Memoizar eventos válidos para evitar recalcular
  const validEvents = useMemo(() => {
    return events.filter(event => getEventCoordinates(event) !== null)
  }, [events])

  // Carrega MapLibre GL com timeout e error handling
  useEffect(() => {
    if (window.maplibregl) {
      setMapLibreLoaded(true)
      return
    }

    const loadMapLibre = async () => {
      try {
        const script = document.createElement('script')
        script.src = 'https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.js'
        script.async = true
        
        const timeoutId = setTimeout(() => {
          setMapError(true)
          console.error('Timeout ao carregar MapLibre GL')
        }, 10000) // 10 segundos timeout
        
        script.onload = () => {
          clearTimeout(timeoutId)
          const link = document.createElement('link')
          link.rel = 'stylesheet'
          link.href = 'https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.css'
          document.head.appendChild(link)
          setMapLibreLoaded(true)
        }
        
        script.onerror = () => {
          clearTimeout(timeoutId)
          setMapError(true)
          console.error('Erro ao carregar MapLibre GL')
        }
        
        document.head.appendChild(script)
      } catch (error) {
        console.error('Erro ao carregar MapLibre:', error)
        setMapError(true)
      }
    }
    
    loadMapLibre()
  }, [])

  // Limpar markers antigos
  const clearMarkers = useCallback(() => {
    markersRef.current.forEach(marker => {
      if (marker && marker.remove) {
        marker.remove()
      }
    })
    markersRef.current = []
  }, [])

  // Criar marker otimizado
  const createMarker = useCallback((coordinates: [number, number], content: string, popup: string) => {
    if (!window.maplibregl || !map.current) return null

    const element = document.createElement('div')
    element.innerHTML = content
    
    const marker = new window.maplibregl.Marker({ element })
      .setLngLat(coordinates)
      .setPopup(
        new window.maplibregl.Popup({ 
          offset: 25,
          maxWidth: '400px',
          closeButton: true,
          closeOnClick: false 
        }).setHTML(popup)
      )
      .addTo(map.current)
    
    return marker
  }, [])

  // Função auxiliar para ajustar brilho da cor
  const adjustBrightness = (hexColor: string, percent: number): string => {
    const num = parseInt(hexColor.replace('#', ''), 16)
    const amt = Math.round(2.55 * percent)
    const R = (num >> 16) + amt
    const G = (num >> 8 & 0x00FF) + amt
    const B = (num & 0x0000FF) + amt
    return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1)
  }

  // Adicionar markers dos eventos (otimizado)
  const addEventMarkers = useCallback(() => {
    if (!map.current || !window.maplibregl) return

    clearMarkers()

    // SEDE PRINCIPAL SECTI
    const sectiMarker = createMarker(
      [-44.26945175767193, -2.4940788352699204],
      `<div class="relative">
        <div class="w-14 h-14 bg-gradient-to-br from-red-600 to-red-800 rounded-full shadow-xl border-4 border-white flex items-center justify-center transform hover:scale-110 transition-transform cursor-pointer">
          <svg class="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/>
          </svg>
        </div>
        <div class="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 rounded-full border-2 border-white animate-pulse flex items-center justify-center">
          <span class="text-xs font-bold text-red-800">S</span>
        </div>
      </div>`,
      `<div class="p-3">
        <h3 class="font-semibold text-red-800 mb-2">SECTI - Sede Principal</h3>
        <p class="text-sm text-gray-600">Av. dos Franceses, Centro<br>São Luís - MA</p>
      </div>`
    )
    if (sectiMarker) markersRef.current.push(sectiMarker)

    // LOCOMOTIVA HUB
    const locomotivaMarker = createMarker(
      [-44.300075131943785, -2.5245462971555543],
      `<div class="relative">
        <div class="w-12 h-12 bg-gradient-to-br from-purple-600 to-purple-800 rounded-full shadow-xl border-4 border-white flex items-center justify-center transform hover:scale-110 transition-transform cursor-pointer">
          <svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clip-rule="evenodd"/>
          </svg>
        </div>
        <div class="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse flex items-center justify-center">
          <span class="text-xs font-bold text-purple-800">H</span>
        </div>
      </div>`,
      `<div class="p-3">
        <h3 class="font-semibold text-purple-800 mb-2">Locomotiva Hub</h3>
        <p class="text-sm text-gray-600">Centro<br>São Luís - MA</p>
      </div>`
    )
    if (locomotivaMarker) markersRef.current.push(locomotivaMarker)

    // Markers dos eventos (processamento em lotes para performance)
    const batchSize = 10
    const processBatch = (startIndex: number) => {
      const endIndex = Math.min(startIndex + batchSize, validEvents.length)
      
      for (let i = startIndex; i < endIndex; i++) {
        const event = validEvents[i]
        const coordinates = getEventCoordinates(event)
        if (!coordinates) continue
        
        const eventDate = new Date(event.start_date)
        
        // Busca ícone e cor específicos da categoria
        const categoryInfo = getCategoryIcon(event.category?.nome || '')
        const color = categoryInfo.color
        
        // Gera SVG do ícone da categoria com design mais moderno e reconhecível
        const iconSvg = `<svg class="w-5 h-5 text-white" fill="white" stroke="white" stroke-width="1.5" viewBox="0 0 24 24" style="filter: drop-shadow(0 1px 2px rgba(0,0,0,0.3));">
          ${getCategoryIconSvgPath(event.category?.nome || '')}
        </svg>`
        
        const eventMarker = createMarker(
          coordinates,
          `<div class="relative">
            <div class="w-12 h-12 rounded-full shadow-xl border-3 border-white flex items-center justify-center transform hover:scale-110 transition-all duration-200 cursor-pointer" style="background: linear-gradient(135deg, ${color} 0%, ${adjustBrightness(color, -15)} 100%);">
              ${iconSvg}
            </div>
            ${event.current_participants && event.current_participants > 0 ? `
              <div class="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-semibold shadow-md border-2 border-white">
                ${event.current_participants}
              </div>
            ` : ''}
          </div>`,
          `<div class="p-4 max-w-sm">
            <div class="flex items-start justify-between mb-2">
              <h3 class="font-semibold text-gray-900 leading-tight">${event.title}</h3>
              <div class="w-3 h-3 rounded-full ml-2 mt-1" style="background-color: ${color}"></div>
            </div>
            ${event.nome_popular ? `<p class="text-gray-500 text-sm mb-2 italic">${event.nome_popular}</p>` : ''}
            <p class="text-gray-600 text-sm mb-3">📍 ${event.local_texto}</p>
            ${event.description ? `<p class="text-gray-500 text-sm mb-3">${event.description}</p>` : ''}
            <div class="space-y-2 text-sm">
              ${event.current_participants ? `<div class="flex items-center space-x-2 text-gray-600"><span>👥 ${event.current_participants}/${event.max_participants || '∞'} participantes</span></div>` : ''}
              <div class="flex items-center space-x-2 text-gray-600"><span>📅 ${eventDate.toLocaleDateString('pt-BR')}</span></div>
              <div class="flex items-center space-x-2 text-gray-600"><span>⏰ ${eventDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span></div>
              ${event.turno ? `<div class="flex items-center space-x-2 text-gray-600"><span>🌅 ${event.turno}</span></div>` : ''}
              ${event.category?.nome ? `<div class="inline-block text-white px-2 py-1 rounded text-xs" style="background-color: ${color}">${event.category.nome}</div>` : ''}
              ${event.status ? `<div class="inline-block ${event.status === 'CONFIRMADO' ? 'bg-green-100 text-green-800' : event.status === 'PENDENTE' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'} px-2 py-1 rounded text-xs ml-2">${event.status}</div>` : ''}
              ${event.instructor_name ? `<div class="flex items-center space-x-2 text-gray-600"><span>👨‍🏫 ${event.instructor_name}</span></div>` : ''}
            </div>
          </div>`
        )
        
        if (eventMarker) markersRef.current.push(eventMarker)
      }
      
      // Processa próximo lote
      if (endIndex < validEvents.length) {
        setTimeout(() => processBatch(endIndex), 16) // ~60fps
      }
    }
    
    // Inicia processamento em lotes
    if (validEvents.length > 0) {
      processBatch(0)
    }
  }, [validEvents, createMarker, clearMarkers])

  // Inicializa o mapa
  useEffect(() => {
    if (!mapLibreLoaded || !mapContainer.current || map.current || loading || mapError) return

    try {
      const maplibregl = window.maplibregl

      map.current = new maplibregl.Map({
        container: mapContainer.current,
        style: {
          "version": 8,
          "sources": {
            "osm": {
              "type": "raster",
              "tiles": [
                "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png",
                "https://b.tile.openstreetmap.org/{z}/{x}/{y}.png",
                "https://c.tile.openstreetmap.org/{z}/{x}/{y}.png"
              ],
              "tileSize": 256,
              "attribution": "© OpenStreetMap contributors"
            }
          },
          "layers": [
            {
              "id": "osm",
              "type": "raster",
              "source": "osm"
            }
          ]
        },
        center: SAO_LUIS_CENTER,
        zoom: 12,
        attributionControl: true
      })

      map.current.addControl(new maplibregl.NavigationControl(), 'top-right')

      map.current.on('load', addEventMarkers)
      map.current.on('error', (e: any) => {
        console.error('Erro no mapa:', e)
        setMapError(true)
      })

    } catch (error) {
      console.error('Erro ao inicializar mapa:', error)
      setMapError(true)
    }

    return () => {
      clearMarkers()
      if (map.current) {
        map.current.remove()
        map.current = null
      }
    }
  }, [mapLibreLoaded, loading, mapError, addEventMarkers, clearMarkers])

  // Atualiza markers quando eventos mudam
  useEffect(() => {
    if (map.current && mapLibreLoaded && !loading) {
      addEventMarkers()
    }
  }, [validEvents, addEventMarkers, mapLibreLoaded, loading])

  if (loading) {
    return (
      <div className="relative">
        <div className="relative h-96 w-full bg-gradient-to-br from-blue-100 via-blue-50 to-green-50 rounded-2xl overflow-hidden border-2 border-gray-100 animate-pulse">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-gray-500 flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span>Carregando mapa de eventos...</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (mapError) {
    return (
      <div className="relative">
        <div className="relative h-96 w-full bg-gradient-to-br from-red-100 via-red-50 to-orange-50 rounded-2xl overflow-hidden border-2 border-red-200">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <MapPin className="h-8 w-8 text-red-400 mx-auto mb-2" />
              <div className="text-red-600 font-medium">Erro ao carregar mapa</div>
              <div className="text-xs text-red-400 mt-1">Verifique sua conexão com a internet</div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!mapLibreLoaded) {
    return (
      <div className="relative">
        <div className="relative h-96 w-full bg-gradient-to-br from-blue-100 via-blue-50 to-green-50 rounded-2xl overflow-hidden border-2 border-gray-100">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <MapPin className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <div className="text-gray-500">Carregando MapLibre GL...</div>
              <div className="text-xs text-gray-400 mt-1">Preparando mapa interativo</div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative">
      {/* Estilos customizados para popups */}
      <style jsx global>{`
        .maplibregl-popup-content {
          border-radius: 12px !important;
          padding: 0 !important;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04) !important;
          border: none !important;
          max-width: 90vw !important;
          max-width: min(400px, 90vw) !important;
        }
        
        @media (max-width: 640px) {
          .maplibregl-popup-content {
            max-width: 85vw !important;
            font-size: 14px !important;
          }
        }
        
        .maplibregl-popup-close-button {
          right: 8px !important;
          top: 8px !important;
          width: 20px !important;
          height: 20px !important;
          background: rgba(255, 255, 255, 0.9) !important;
          border-radius: 50% !important;
          color: #374151 !important;
          font-size: 14px !important;
          font-weight: bold !important;
          border: none !important;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1) !important;
        }
        
        @media (max-width: 640px) {
          .maplibregl-popup-close-button {
            width: 24px !important;
            height: 24px !important;
            font-size: 16px !important;
          }
        }
        
        .maplibregl-popup-close-button:hover {
          background: rgba(255, 255, 255, 1) !important;
          color: #111827 !important;
        }
        
        .maplibregl-control-container {
          position: absolute !important;
        }
        
        @media (max-width: 640px) {
          .maplibregl-ctrl-group {
            margin: 8px !important;
          }
          
          .maplibregl-ctrl-group button {
            width: 32px !important;
            height: 32px !important;
          }
        }
      `}</style>

      {/* Container do Mapa Real */}
      <div className="relative h-[300px] sm:h-[400px] lg:h-[500px] xl:h-[600px] w-full rounded-2xl overflow-hidden border-2 border-gray-100 shadow-lg">
        <div ref={mapContainer} className="w-full h-full" />
        
        {/* Legenda Responsiva */}
        <div className="absolute bottom-2 sm:bottom-4 left-2 sm:left-4 z-10">
          <Card className="p-2 sm:p-3 bg-white/95 backdrop-blur-sm border-0 shadow-lg">
            <div className="space-y-1 sm:space-y-2 text-xs sm:text-sm">
              <div className="flex items-center space-x-1 sm:space-x-2">
                <div className="w-3 h-3 sm:w-4 sm:h-4 bg-gradient-to-br from-red-600 to-red-800 rounded-full border border-white"></div>
                <span className="text-gray-700">SECTI</span>
              </div>
              <div className="flex items-center space-x-1 sm:space-x-2">
                <div className="w-3 h-3 sm:w-4 sm:h-4 bg-gradient-to-br from-purple-600 to-purple-800 rounded-full border border-white"></div>
                <span className="text-gray-700">Hub</span>
              </div>
              <div className="flex items-center space-x-1 sm:space-x-2">
                <div className="w-3 h-3 sm:w-4 sm:h-4 bg-blue-500 rounded-full border border-white"></div>
                <span className="text-gray-700">Eventos</span>
              </div>
              <div className="text-[10px] sm:text-xs text-gray-500 mt-1">
                {validEvents.length} eventos
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

// Export default para lazy loading
export default RealMap
