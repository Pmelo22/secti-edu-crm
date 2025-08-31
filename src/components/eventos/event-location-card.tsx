"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  MapPin, 
  ExternalLink, 
  Navigation,
  Building,
  Phone,
  Globe
} from "lucide-react"
import React, { useEffect, useRef, useState } from "react"
import { Event } from "@/lib/types/events"

interface EventLocationCardProps {
  event: Event
}

export function EventLocationCard({ event }: EventLocationCardProps) {
  const hasLocationInfo = event.local || event.local_texto || event.latitude || event.longitude

  const getGoogleMapsUrl = () => {
    if (!hasLocationInfo) return null
    
    const query = [
      event.local || event.local_texto,
      event.endereco,
      event.cidade,
      event.estado
    ].filter(Boolean).join(', ')
    
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
  }


  // Mini-mapa MapLibre GL
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<any>(null)
  const marker = useRef<any>(null)
  const [mapLibreLoaded, setMapLibreLoaded] = useState(false)
  const [mapError, setMapError] = useState(false)

  // Determina coordenadas do evento
  const getCoordinates = () => {
    if (event.latitude && event.longitude) {
      return [event.longitude, event.latitude]
    }
    // fallback: São Luís
    return [-44.3068, -2.5307]
  }

  // Carrega MapLibre GL
  useEffect(() => {
    if (window.maplibregl) {
      setMapLibreLoaded(true)
      return
    }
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
    script.onerror = () => setMapError(true)
    document.head.appendChild(script)
  }, [])

  // Inicializa o mini-mapa
  useEffect(() => {
    if (!mapLibreLoaded || !mapContainer.current || map.current || mapError) return
    try {
      const maplibregl = window.maplibregl
      const coords = getCoordinates()
      map.current = new maplibregl.Map({
        container: mapContainer.current,
        style: {
          version: 8,
          sources: {
            osm: {
              type: 'raster',
              tiles: [
                'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
                'https://b.tile.openstreetmap.org/{z}/{x}/{y}.png',
                'https://c.tile.openstreetmap.org/{z}/{x}/{y}.png'
              ],
              tileSize: 256,
              attribution: '© OpenStreetMap contributors'
            }
          },
          layers: [
            {
              id: 'osm',
              type: 'raster',
              source: 'osm',
              minzoom: 0,
              maxzoom: 19
            }
          ]
        },
        center: coords,
        zoom: 14,
        attributionControl: false
      })
      // Adiciona marcador
      marker.current = new maplibregl.Marker()
        .setLngLat(coords)
        .addTo(map.current)
    } catch (e) {
      setMapError(true)
    }
    // Cleanup
    return () => {
      if (map.current) {
        map.current.remove()
        map.current = null
      }
    }
  }, [mapLibreLoaded])

  const getDirectionsUrl = () => {
    if (!hasLocationInfo) return null
    
    const destination = [
      event.local || event.local_texto,
      event.endereco,
      event.cidade,
      event.estado
    ].filter(Boolean).join(', ')
    
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`
  }

  // Endereço via reverse geocoding
  const [address, setAddress] = useState<string>("")
  useEffect(() => {
    const fetchAddress = async () => {
      if (event.latitude && event.longitude) {
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${event.latitude}&lon=${event.longitude}`)
          const data = await res.json()
          setAddress(data.display_name || "")
        } catch {
          setAddress("")
        }
      } else {
        setAddress("")
      }
    }
    fetchAddress()
  }, [event.latitude, event.longitude])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <MapPin className="h-5 w-5" />
          <span>Localização</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!hasLocationInfo ? (
          <div className="text-center py-8">
            <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Localização não informada</p>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row gap-4">
            {/* Coluna esquerda: local e endereço */}
            <div className="flex-1 min-w-[220px] space-y-4">
              {(event.local || event.local_texto) && (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-sm">
                    <Building className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Nome do Local</span>
                  </div>
                  <p className="text-sm font-medium ml-6">{event.local || event.local_texto}</p>
                </div>
              )}
              {address && (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Endereço</span>
                  </div>
                  <p className="text-sm text-muted-foreground ml-6">
                    {address}
                  </p>
                </div>
              )}
              {/* Botões de navegação */}
              <div className="flex flex-wrap gap-2 pt-2">
                {event.latitude && event.longitude && (
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                  >
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${event.latitude},${event.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Ver no Maps
                    </a>
                  </Button>
                )}
                {event.latitude && event.longitude && (
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                  >
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${event.latitude},${event.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Navigation className="h-4 w-4 mr-2" />
                      Como Chegar
                    </a>
                  </Button>
                )}
              </div>
            </div>
            {/* Coluna direita: mapa */}
            <div className="flex-1 flex items-center justify-center">
              <div
                ref={mapContainer}
                style={{ width: '100%', height: 250, borderRadius: 12, border: '1px solid #e5e7eb', minWidth: 220, minHeight: 200, maxWidth: 400 }}
                className="bg-gray-100"
              />
              {mapError && (
                <div className="text-xs text-red-600 mt-2">Erro ao carregar o mapa</div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
