"use client"

import { motion } from "framer-motion"
import { MapPin } from "lucide-react"
import { Card } from "@/components/ui/card"
import { useState, useEffect, useRef } from "react"
import { useEventsCache } from "@/hooks/use-events-cache"
import { type Event } from "@/lib/client-queries"

// Coordenadas reais de São Luís, MA
const SAO_LUIS_CENTER = [-44.3068, -2.5307]

// Mapeamento de locais para coordenadas reais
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

// Função para obter coordenadas de um evento
function getEventCoordinates(event: Event): [number, number] {
  const location = event.location?.toLowerCase() || ""
  
  for (const [key, coords] of Object.entries(LOCATION_COORDINATES)) {
    if (location.includes(key.toLowerCase())) {
      return coords
    }
  }
  
  // Coordenadas padrão (centro de São Luís) com pequeno offset aleatório
  const offset = Math.random() * 0.01 - 0.005
  return [SAO_LUIS_CENTER[0] + offset, SAO_LUIS_CENTER[1] + offset]
}

declare global {
  interface Window {
    maplibregl: any
  }
}

export function RealMap() {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<any>(null)
  const { events, loading } = useEventsCache()
  const [mapLibreLoaded, setMapLibreLoaded] = useState(false)

  // Carrega MapLibre GL dinamicamente
  useEffect(() => {
    const loadMapLibre = async () => {
      try {
        // Carrega via CDN
        const script = document.createElement('script')
        script.src = 'https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.js'
        script.onload = () => {
          const link = document.createElement('link')
          link.rel = 'stylesheet'
          link.href = 'https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.css'
          document.head.appendChild(link)
          setMapLibreLoaded(true)
        }
        document.head.appendChild(script)
      } catch (error) {
        console.error('Erro ao carregar MapLibre:', error)
        setMapLibreLoaded(false)
      }
    }
    
    if (!window.maplibregl) {
      loadMapLibre()
    } else {
      setMapLibreLoaded(true)
    }
  }, [])

  // Inicializa o mapa
  useEffect(() => {
    if (!mapLibreLoaded || !mapContainer.current || map.current || loading) return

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

    map.current.on('load', () => {
      addEventMarkers()
    })

    return () => {
      if (map.current) {
        map.current.remove()
      }
    }
  }, [mapLibreLoaded, loading, events])

  const addEventMarkers = () => {
    if (!map.current) return

    const maplibregl = window.maplibregl

    // SEDE PRINCIPAL SECTI
    const sectiSedeElement = document.createElement('div')
    sectiSedeElement.innerHTML = `
      <div class="relative">
        <div class="w-14 h-14 bg-gradient-to-br from-red-600 to-red-800 rounded-full shadow-xl border-4 border-white flex items-center justify-center transform hover:scale-110 transition-transform cursor-pointer">
          <svg class="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/>
          </svg>
        </div>
        <div class="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 rounded-full border-2 border-white animate-pulse flex items-center justify-center">
          <span class="text-xs font-bold text-red-800">S</span>
        </div>
        <div class="absolute top-0 left-0 w-14 h-14 bg-red-600 rounded-full opacity-30 animate-ping"></div>
      </div>
    `
    
    const sectiSedeMarker = new maplibregl.Marker({
      element: sectiSedeElement
    })
      .setLngLat([-44.26945175767193, -2.4940788352699204])
      .setPopup(
        new maplibregl.Popup({ offset: 30, maxWidth: '250px' })
          .setHTML(`
            <div class="p-3">
              <h3 class="font-semibold text-red-800 mb-2">SECTI - Sede Principal</h3>
              <p class="text-sm text-gray-600">Av. dos Franceses, Centro<br>São Luís - MA</p>
            </div>
          `)
      )
      .addTo(map.current)

    // LOCOMOTIVA HUB
    const locomotivaElement = document.createElement('div')
    locomotivaElement.innerHTML = `
      <div class="relative">
        <div class="w-12 h-12 bg-gradient-to-br from-purple-600 to-purple-800 rounded-full shadow-xl border-4 border-white flex items-center justify-center transform hover:scale-110 transition-transform cursor-pointer">
          <svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clip-rule="evenodd"/>
          </svg>
        </div>
        <div class="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse flex items-center justify-center">
          <span class="text-xs font-bold text-purple-800">H</span>
        </div>
        <div class="absolute top-0 left-0 w-12 h-12 bg-purple-600 rounded-full opacity-20 animate-ping"></div>
      </div>
    `
    
    const locomotivaMarker = new maplibregl.Marker({
      element: locomotivaElement
    })
      .setLngLat([-44.300075131943785, -2.5245462971555543])
      .setPopup(
        new maplibregl.Popup({ offset: 30, maxWidth: '250px' })
          .setHTML(`
            <div class="p-3">
              <h3 class="font-semibold text-purple-800 mb-2">Locomotiva Hub</h3>
              <p class="text-sm text-gray-600">Centro<br>São Luís - MA</p>
            </div>
          `)
      )
      .addTo(map.current)

    // Markers dos eventos - apenas se houver coordenadas no banco
    events.forEach((event) => {
      // Só adiciona no mapa se o evento tiver coordenadas específicas
      // Futuramente isso virá do formulário de cadastro
      const coordinates = getEventCoordinates(event)
      const eventDate = new Date(event.start_date)
      
      const categoryColors: { [key: string]: string } = {
        'blue': '#3b82f6',
        'green': '#10b981',
        'purple': '#8b5cf6',
        'orange': '#f97316',
        'red': '#ef4444',
        'yellow': '#eab308',
        'pink': '#ec4899',
        'indigo': '#6366f1',
      }

      const color = categoryColors[event.event_categories?.color || 'blue'] || '#3b82f6'

      // Elemento customizado para evento
      const eventElement = document.createElement('div')
      eventElement.innerHTML = `
        <div class="relative">
          <div class="w-10 h-10 rounded-full shadow-lg border-3 border-white flex items-center justify-center transform hover:scale-110 transition-transform cursor-pointer" style="background-color: ${color}">
            <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"/>
            </svg>
          </div>
          ${event.current_participants && event.current_participants > 0 ? `
            <div class="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold">
              ${event.current_participants}
            </div>
          ` : ''}
        </div>
      `

      const marker = new maplibregl.Marker({
        element: eventElement
      })
        .setLngLat(coordinates)
        .setPopup(
          new maplibregl.Popup({ offset: 25 })
            .setHTML(`
              <div class="p-4 max-w-sm">
                <div class="flex items-start justify-between mb-2">
                  <h3 class="font-semibold text-gray-900 leading-tight">${event.title}</h3>
                  <div class="w-3 h-3 rounded-full ml-2 mt-1" style="background-color: ${color}"></div>
                </div>
                
                <p class="text-gray-600 text-sm mb-3">
                  📍 ${event.location}
                </p>
                
                ${event.description ? `
                  <p class="text-gray-500 text-sm mb-3 italic">
                    ${event.description}
                  </p>
                ` : ''}
                
                <div class="space-y-2 text-sm">
                  ${event.current_participants ? `
                    <div class="flex items-center space-x-2 text-gray-600">
                      <span>👥 ${event.current_participants} participantes</span>
                    </div>
                  ` : ''}
                  
                  <div class="flex items-center space-x-2 text-gray-600">
                    <span>📅 ${eventDate.toLocaleDateString('pt-BR')}</span>
                  </div>
                  
                  <div class="flex items-center space-x-2 text-gray-600">
                    <span>⏰ ${eventDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  
                  ${event.event_categories?.name ? `
                    <div class="inline-block bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                      ${event.event_categories.name}
                    </div>
                  ` : ''}
                  
                  <div class="mt-3 pt-2 border-t border-gray-200">
                    <p class="text-xs text-blue-600 font-medium">🗓️ Evento futuro • Cadastrado via formulário</p>
                  </div>
                </div>
              </div>
            `)
        )
        .addTo(map.current)
    })
  }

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
          max-width: 400px !important;
        }
        .maplibregl-popup-tip {
          border-top-color: rgb(239 68 68) !important;
        }
        .maplibregl-popup-close-button {
          right: 8px !important;
          top: 8px !important;
          width: 24px !important;
          height: 24px !important;
          background: rgba(255, 255, 255, 0.9) !important;
          border-radius: 50% !important;
          color: #374151 !important;
          font-size: 16px !important;
          font-weight: bold !important;
          border: none !important;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1) !important;
        }
        .maplibregl-popup-close-button:hover {
          background: rgba(255, 255, 255, 1) !important;
          color: #111827 !important;
        }
      `}</style>

      {/* Container do Mapa Real - Aumentado */}
      <div className="relative h-[600px] w-full rounded-2xl overflow-hidden border-2 border-gray-100 shadow-lg">
        <div ref={mapContainer} className="w-full h-full" />
        
        {/* Legenda Simples */}
        <div className="absolute bottom-4 left-4 z-10">
          <Card className="p-3 bg-white/95 backdrop-blur-sm border-0 shadow-lg">
            <div className="space-y-2 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-gradient-to-br from-red-600 to-red-800 rounded-full border border-white"></div>
                <span className="text-gray-700">SECTI - Sede</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-gradient-to-br from-purple-600 to-purple-800 rounded-full border border-white"></div>
                <span className="text-gray-700">Locomotiva Hub</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-blue-500 rounded-full border border-white"></div>
                <span className="text-gray-700">Eventos</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
