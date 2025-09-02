"use client"

import { MapPin } from "lucide-react"
import { Card } from "@/components/ui/card"
import { useState, useEffect, useRef, useCallback, useMemo } from "react"
import { useEventsCache } from "@/hooks/use-events-cache"
import { getCategoryIcon, getCategoryIconSvgPath } from "@/lib/categories"
import { type Event } from "@/lib/client-queries"
import { EventPopup } from "@/components/ui/event-popup"
// @ts-ignore
import Supercluster from 'supercluster'

// Coordenadas reais de São Luís, MA
const SAO_LUIS_CENTER = [-44.3068, -2.5307]

// Mapeamento de locais para coordenadas reais
const LOCATION_COORDINATES: { [key: string]: [number, number] } = {
  "UFMA": [-44.3091, -2.5566],
  "IFMA": [-44.2619, -2.5440],
  "SENAI": [-44.2756, -2.5298],
  "Renascença": [-44.2282, -2.4987],
  "Cohama": [-44.2845, -2.5089],
  "Calhau": [-44.2423, -2.4932],
  "Turu": [-44.3234, -2.4856],
  "UEMA": [-44.3201, -2.4892],
  "Centro": [-44.3068, -2.5307],
}

const getEventCoordinates = (event: Event): [number, number] | null => {
  if (event.latitude != null && event.longitude != null) {
    return [event.longitude, event.latitude]
  }
  
  const location = event.local_texto?.toLowerCase() || ""
  
  for (const [key, coords] of Object.entries(LOCATION_COORDINATES)) {
    if (location.includes(key.toLowerCase())) {
      return coords
    }
  }
  
  return null
}

declare global {
  interface Window {
    maplibregl: any
  }
}

export function ImprovedMap() {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<any>(null)
  const markersRef = useRef<any[]>([])
  const clustersRef = useRef<any[]>([])
  const { events, loading } = useEventsCache()
  const [mapLibreLoaded, setMapLibreLoaded] = useState(false)
  const [mapError, setMapError] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [clusterEvents, setClusterEvents] = useState<Event[] | null>(null)

  // Memoizar eventos válidos
  const validEvents = useMemo(() => {
    return events.filter(event => getEventCoordinates(event) !== null)
  }, [events])

  // Configurar supercluster
  const cluster = useMemo(() => {
    const supercluster = new Supercluster({
      radius: 50, // raio do cluster em pixels
      maxZoom: 16, // zoom máximo para clustering
      minZoom: 0,
      minPoints: 2 // mínimo de pontos para formar cluster
    })

    // Transformar eventos em features GeoJSON
    const features = validEvents.map(event => {
      const coordinates = getEventCoordinates(event)
      if (!coordinates) return null
      
      return {
        type: 'Feature',
        properties: {
          event: event,
          cluster: false,
          eventId: event.id
        },
        geometry: {
          type: 'Point',
          coordinates: coordinates
        }
      }
    }).filter(Boolean)

    supercluster.load(features)
    return supercluster
  }, [validEvents])

  // Carrega MapLibre GL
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
        }, 10000)
        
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

  // Limpar markers e clusters
  const clearMarkersAndClusters = useCallback(() => {
    markersRef.current.forEach(marker => {
      if (marker && marker.remove) {
        marker.remove()
      }
    })
    markersRef.current = []

    clustersRef.current.forEach(clusterMarker => {
      if (clusterMarker && clusterMarker.remove) {
        clusterMarker.remove()
      }
    })
    clustersRef.current = []
  }, [])

  // Criar marker individual
  const createMarker = useCallback((coordinates: [number, number], content: string, event?: Event) => {
    if (!window.maplibregl || !map.current) return null

    const element = document.createElement('div')
    element.innerHTML = content
    element.style.cursor = 'pointer'
    
    const marker = new window.maplibregl.Marker({ element })
      .setLngLat(coordinates)
      .addTo(map.current)

    // Adicionar evento de clique se for um evento individual
    if (event) {
      element.addEventListener('click', () => {
        setSelectedEvent(event)
        setClusterEvents(null)
      })
    }
    
    return marker
  }, [])

  // Criar marker de cluster
  const createClusterMarker = useCallback((coordinates: [number, number], pointCount: number, clusterId: number) => {
    if (!window.maplibregl || !map.current) return null

    const element = document.createElement('div')
    element.innerHTML = `
      <div class="relative cursor-pointer">
        <div class="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-800 rounded-full shadow-xl border-4 border-white flex items-center justify-center transform hover:scale-110 transition-transform">
          <span class="text-white font-bold text-sm">${pointCount}</span>
        </div>
        <div class="absolute -top-1 -right-1 w-6 h-6 bg-orange-500 rounded-full border-2 border-white flex items-center justify-center">
          <span class="text-xs font-bold text-white">+</span>
        </div>
      </div>
    `
    
    const marker = new window.maplibregl.Marker({ element })
      .setLngLat(coordinates)
      .addTo(map.current)

    // Adicionar evento de clique para clusters
    element.addEventListener('click', () => {
      const zoom = map.current.getZoom()
      const clusterExpansionZoom = cluster.getClusterExpansionZoom(clusterId)
      
      if (clusterExpansionZoom <= 16) {
        // Se pode expandir, faz zoom
        map.current.flyTo({
          center: coordinates,
          zoom: clusterExpansionZoom,
          duration: 1000
        })
      } else {
        // Se não pode expandir mais, mostra lista de eventos
        const leaves = cluster.getLeaves(clusterId, Infinity)
        const eventsInCluster = leaves.map((leaf: any) => leaf.properties.event)
        setClusterEvents(eventsInCluster)
        setSelectedEvent(null)
      }
    })
    
    return marker
  }, [cluster])

  // Adicionar markers com clustering
  const addMarkersWithClustering = useCallback(() => {
    if (!map.current || !window.maplibregl) return

    clearMarkersAndClusters()

    const zoom = map.current.getZoom()
    const bounds = map.current.getBounds()
    
    // Obter clusters para o nível de zoom atual
    const clusters = cluster.getClusters([
      bounds.getWest(),
      bounds.getSouth(),
      bounds.getEast(),
      bounds.getNorth()
    ], Math.floor(zoom))

    // Adicionar SEDE PRINCIPAL SECTI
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
      </div>`
    )
    if (sectiMarker) markersRef.current.push(sectiMarker)

    // Adicionar LOCOMOTIVA HUB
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
      </div>`
    )
    if (locomotivaMarker) markersRef.current.push(locomotivaMarker)

    // Adicionar clusters e eventos individuais
    clusters.forEach((feature: any) => {
      const [longitude, latitude] = feature.geometry.coordinates
      const coordinates: [number, number] = [longitude, latitude]
      
      if (feature.properties.cluster) {
        // É um cluster
        const pointCount = feature.properties.point_count
        const clusterId = feature.properties.cluster_id
        
        const clusterMarker = createClusterMarker(coordinates, pointCount, clusterId)
        if (clusterMarker) clustersRef.current.push(clusterMarker)
      } else {
        // É um evento individual
        const event = feature.properties.event
        const categoryInfo = getCategoryIcon(event.category?.nome || '')
        const color = event.category?.cor || categoryInfo.color
        
        const iconSvg = `<svg class="w-5 h-5 text-white" fill="white" stroke="white" stroke-width="1.5" viewBox="0 0 24 24">
          ${getCategoryIconSvgPath(event.category?.nome || '')}
        </svg>`
        
        const eventMarker = createMarker(
          coordinates,
          `<div class="relative">
            <div class="w-10 h-10 rounded-full shadow-xl border-3 border-white flex items-center justify-center transform hover:scale-110 transition-all duration-200 cursor-pointer" style="background: linear-gradient(135deg, ${color} 0%, ${color}dd 100%);">
              ${iconSvg}
            </div>
            ${event.current_participants && event.current_participants > 0 ? `
              <div class="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold shadow-md border-2 border-white">
                ${event.current_participants}
              </div>
            ` : ''}
          </div>`,
          event
        )
        
        if (eventMarker) markersRef.current.push(eventMarker)
      }
    })
  }, [cluster, createMarker, createClusterMarker, clearMarkersAndClusters])

  // Inicializar mapa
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
        zoom: 11, // Zoom reduzido para cobrir toda a área de São Luís
        attributionControl: true
      })

      map.current.addControl(new maplibregl.NavigationControl(), 'top-right')

      map.current.on('load', addMarkersWithClustering)
      map.current.on('zoom', addMarkersWithClustering)
      map.current.on('move', addMarkersWithClustering)
      
      map.current.on('error', (e: any) => {
        console.error('Erro no mapa:', e)
        setMapError(true)
      })

    } catch (error) {
      console.error('Erro ao inicializar mapa:', error)
      setMapError(true)
    }

    return () => {
      clearMarkersAndClusters()
      if (map.current) {
        map.current.remove()
        map.current = null
      }
    }
  }, [mapLibreLoaded, loading, mapError, addMarkersWithClustering, clearMarkersAndClusters])

  // Atualizar markers quando eventos mudam
  useEffect(() => {
    if (map.current && mapLibreLoaded && !loading) {
      addMarkersWithClustering()
    }
  }, [validEvents, addMarkersWithClustering, mapLibreLoaded, loading])

  const handleClosePopup = useCallback(() => {
    setSelectedEvent(null)
  }, [])

  const handleCloseClusterPopup = useCallback(() => {
    setClusterEvents(null)
  }, [])

  const handleEventFromCluster = useCallback((event: Event) => {
    setClusterEvents(null)
    setSelectedEvent(event)
  }, [])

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
      {/* Popups */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="relative">
            <EventPopup 
              event={selectedEvent} 
              onClose={handleClosePopup}
              className="shadow-2xl animate-in zoom-in-95 duration-200"
            />
            <button
              onClick={handleClosePopup}
              className="absolute -top-2 -right-2 w-6 h-6 bg-white rounded-full shadow-lg flex items-center justify-center text-gray-400 hover:text-gray-600 border-2 border-gray-100"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {clusterEvents && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="relative bg-white rounded-lg shadow-2xl max-w-md w-full max-h-96 overflow-hidden">
            <div className="p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Eventos nesta localização ({clusterEvents.length})
              </h3>
            </div>
            <div className="overflow-y-auto max-h-80 p-4 space-y-2">
              {clusterEvents.map((event) => (
                <div
                  key={event.id}
                  onClick={() => handleEventFromCluster(event)}
                  className="p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-sm text-gray-900">{event.title}</h4>
                      <p className="text-xs text-gray-500 mt-1">{event.local_texto}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(event.start_date).toLocaleDateString('pt-BR')} às{' '}
                        {new Date(event.start_date).toLocaleTimeString('pt-BR', { 
                          hour: '2-digit', 
                          minute: '2-digit',
                          timeZone: 'America/Fortaleza'
                        })}
                      </p>
                    </div>
                    {event.category && (
                      <div 
                        className="w-3 h-3 rounded-full ml-2"
                        style={{ backgroundColor: event.category.cor }}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={handleCloseClusterPopup}
              className="absolute top-4 right-4 w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Container do Mapa */}
      <div className="relative h-[300px] sm:h-[400px] lg:h-[500px] xl:h-[600px] w-full rounded-2xl overflow-hidden border-2 border-gray-100 shadow-lg">
        <div ref={mapContainer} className="w-full h-full" />
        
        {/* Legenda Simplificada */}
        <div className="absolute bottom-2 sm:bottom-4 left-2 sm:left-4 z-10">
          <Card className="p-2 sm:p-3 bg-white/95 backdrop-blur-sm border-0 shadow-lg">
            <div className="space-y-1 sm:space-y-2 text-xs sm:text-sm">
              <div className="flex items-center space-x-1 sm:space-x-2">
                <div className="w-3 h-3 sm:w-4 sm:h-4 bg-gradient-to-br from-red-600 to-red-800 rounded-full border border-white"></div>
                <span className="text-gray-700">Secti</span>
              </div>
              <div className="flex items-center space-x-1 sm:space-x-2">
                <div className="w-3 h-3 sm:w-4 sm:h-4 bg-gradient-to-br from-purple-600 to-purple-800 rounded-full border border-white"></div>
                <span className="text-gray-700">Hub</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default ImprovedMap
