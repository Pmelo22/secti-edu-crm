"use client"

import React, { useState, useCallback, useEffect, useRef } from 'react'
import { MapPin, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface LocationPoint {
  lat: number
  lng: number
  address?: string
}

interface LocationPickerProps {
  value?: LocationPoint | null
  onChange?: (location: LocationPoint | null) => void
  defaultCenter?: LocationPoint
  className?: string
}

// Coordenadas padrão do Maranhão (São Luís)
const DEFAULT_CENTER: LocationPoint = {
  lat: -2.5307,
  lng: -44.3068,
  address: 'São Luís, MA'
}

declare global {
  interface Window {
    maplibregl: any
  }
}

export function LocationPicker({ 
  value, 
  onChange, 
  defaultCenter = DEFAULT_CENTER,
  className 
}: LocationPickerProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<any>(null)
  const marker = useRef<any>(null)
  const [selectedLocation, setSelectedLocation] = useState<LocationPoint | null>(value || null)
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [mapLibreLoaded, setMapLibreLoaded] = useState(false)
  const [mapError, setMapError] = useState(false)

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
        
        script.onload = () => {
          const link = document.createElement('link')
          link.rel = 'stylesheet'
          link.href = 'https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.css'
          document.head.appendChild(link)
          setMapLibreLoaded(true)
        }
        
        script.onerror = () => {
          setMapError(true)
        }
        
        document.head.appendChild(script)
      } catch (error) {
        setMapError(true)
      }
    }
    
    loadMapLibre()
  }, [])

  // Inicializa o mapa
  useEffect(() => {
    if (!mapLibreLoaded || !mapContainer.current || map.current || mapError) return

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
        center: [defaultCenter.lng, defaultCenter.lat],
        zoom: 12,
        attributionControl: false
      })

      // Adiciona controles de navegação
      map.current.addControl(new maplibregl.NavigationControl(), 'top-right')

      // Click no mapa para selecionar localização
      map.current.on('click', (e: any) => {
        const location: LocationPoint = {
          lat: e.lngLat.lat,
          lng: e.lngLat.lng,
          address: `${e.lngLat.lat.toFixed(4)}, ${e.lngLat.lng.toFixed(4)}`
        }
        handleLocationSelect(location)
      })

      // Adiciona marcadores dos locais comuns
      map.current.on('load', () => {
        // Se já há uma localização selecionada, adiciona o marcador
        if (selectedLocation) {
          addSelectedMarker(selectedLocation)
        }
      })

    } catch (error) {
      console.error('Erro ao inicializar mapa:', error)
      setMapError(true)
    }

    return () => {
      if (marker.current) {
        marker.current.remove()
      }
      if (map.current) {
        map.current.remove()
        map.current = null
      }
    }
  }, [mapLibreLoaded, mapError])

  const addSelectedMarker = useCallback((location: LocationPoint) => {
    if (!map.current || !window.maplibregl) return

    // Remove marcador anterior
    if (marker.current) {
      marker.current.remove()
    }

    // Cria elemento do marcador selecionado
    const el = document.createElement('div')
    el.innerHTML = `
      <div class="relative">
        <div class="w-10 h-10 bg-gradient-to-br from-green-500 to-green-700 rounded-full shadow-xl border-4 border-white flex items-center justify-center animate-pulse">
          <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"/>
          </svg>
        </div>
        <div class="absolute inset-0 rounded-full border-2 border-green-400 animate-ping opacity-75"></div>
      </div>
    `

    marker.current = new window.maplibregl.Marker({ element: el })
      .setLngLat([location.lng, location.lat])
      .setPopup(
        new window.maplibregl.Popup({ offset: 25 }).setHTML(`
          <div class="p-3">
            <div class="font-medium">📍 Localização Selecionada</div>
            <div class="text-sm text-gray-600 mt-1">${location.address || 'Local personalizado'}</div>
            <div class="text-xs text-gray-500 mt-1">${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}</div>
          </div>
        `)
      )
      .addTo(map.current)

    // Centraliza o mapa na localização
    map.current.flyTo({
      center: [location.lng, location.lat],
      zoom: 14
    })
  }, [])

  const handleLocationSelect = useCallback((location: LocationPoint) => {
    setSelectedLocation(location)
    onChange?.(location)
    addSelectedMarker(location)
  }, [onChange, addSelectedMarker])

  const handleSearchLocation = async () => {
    if (!searchQuery.trim()) return
    
    setIsLoading(true)
    // Aqui poderia implementar busca via API de geocoding se necessário
    setIsLoading(false)
  }

  return (
    <div className={className}>
      <div className="space-y-4">
        {/* Busca de localização */}
        <div className="space-y-2">
          <Label>Buscar localização</Label>
          <div className="flex gap-2">
            <Input
              placeholder="Digite o endereço ou nome do local..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearchLocation()}
            />
            <Button 
              variant="outline" 
              size="icon"
              onClick={handleSearchLocation}
              disabled={isLoading}
            >
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Mapa Real */}
        <div className="relative h-64 w-full rounded-2xl overflow-hidden border-2 border-gray-100 shadow-lg">
          {!mapLibreLoaded && !mapError && (
            <div className="absolute inset-0 bg-gradient-to-br from-blue-100 via-blue-50 to-green-50 flex items-center justify-center">
              <div className="text-gray-500 flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span>Carregando mapa...</span>
              </div>
            </div>
          )}
          
          {mapError && (
            <div className="absolute inset-0 bg-gradient-to-br from-red-100 via-red-50 to-orange-50 flex items-center justify-center">
              <div className="text-center">
                <MapPin className="h-8 w-8 text-red-400 mx-auto mb-2" />
                <div className="text-red-600 font-medium">Erro ao carregar mapa</div>
                <div className="text-xs text-red-400 mt-1">Verifique sua conexão</div>
              </div>
            </div>
          )}
          
          <div ref={mapContainer} className="w-full h-full" />
          
          {/* Informações da localização selecionada */}
          {selectedLocation && (
            <div className="absolute bottom-3 left-3 right-3">
              <div className="bg-white/95 backdrop-blur-sm rounded-xl px-4 py-3 text-sm shadow-lg border">
                <div className="font-semibold text-gray-900 truncate">
                  📍 {selectedLocation.address || 'Localização selecionada'}
                </div>
                <div className="text-xs text-gray-600 mt-1">
                  São Luís, MA • {selectedLocation.lat.toFixed(4)}, {selectedLocation.lng.toFixed(4)}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Coordenadas manuais */}
        {selectedLocation && (
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label htmlFor="lat">Latitude</Label>
              <Input
                id="lat"
                type="number"
                step="any"
                value={selectedLocation.lat}
                onChange={(e) => {
                  const lat = parseFloat(e.target.value)
                  if (!isNaN(lat)) {
                    const newLocation = { ...selectedLocation, lat }
                    setSelectedLocation(newLocation)
                    onChange?.(newLocation)
                    addSelectedMarker(newLocation)
                  }
                }}
              />
            </div>
            <div>
              <Label htmlFor="lng">Longitude</Label>
              <Input
                id="lng"
                type="number"
                step="any"
                value={selectedLocation.lng}
                onChange={(e) => {
                  const lng = parseFloat(e.target.value)
                  if (!isNaN(lng)) {
                    const newLocation = { ...selectedLocation, lng }
                    setSelectedLocation(newLocation)
                    onChange?.(newLocation)
                    addSelectedMarker(newLocation)
                  }
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export type { LocationPoint }
