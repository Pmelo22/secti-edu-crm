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
import { Event } from "@/lib/types/events"

interface EventLocationCardProps {
  event: Event
}

export function EventLocationCard({ event }: EventLocationCardProps) {
  const hasLocationInfo = event.local || event.local_texto || event.endereco || event.cidade || event.estado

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

  const getGoogleMapsEmbedUrl = () => {
    if (!hasLocationInfo) return null
    
    const query = [
      event.local || event.local_texto,
      event.endereco,
      event.cidade,
      event.estado
    ].filter(Boolean).join(', ')
    
    return `https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&q=${encodeURIComponent(query)}`
  }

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

  const formatAddress = () => {
    const parts = []
    
    if (event.endereco) parts.push(event.endereco)
    if (event.cidade && event.estado) {
      parts.push(`${event.cidade}, ${event.estado}`)
    } else if (event.cidade) {
      parts.push(event.cidade)
    } else if (event.estado) {
      parts.push(event.estado)
    }
    
    return parts.join(' - ')
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <MapPin className="h-5 w-5" />
          <span>Localização</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {!hasLocationInfo ? (
          <div className="text-center py-8">
            <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Localização não informada</p>
          </div>
        ) : (
          <>
            {/* Local principal */}
            {(event.local || event.local_texto) && (
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Building className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Local</span>
                </div>
                <p className="text-sm font-medium ml-6">{event.local || event.local_texto}</p>
              </div>
            )}

            {/* Endereço completo */}
            {formatAddress() && (
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Endereço</span>
                </div>
                <p className="text-sm text-muted-foreground ml-6">
                  {formatAddress()}
                </p>
              </div>
            )}

            {/* Informações de contato do local */}
            {event.contato_local && (
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Contato do Local</span>
                </div>
                <p className="text-sm text-muted-foreground ml-6">
                  {event.contato_local}
                </p>
              </div>
            )}

            {/* Link do local */}
            {event.link_local && (
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Website do Local</span>
                </div>
                <div className="ml-6">
                  <a
                    href={event.link_local}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:text-blue-800 underline"
                  >
                    {event.link_local}
                  </a>
                </div>
              </div>
            )}

            {/* Mapa do Google */}
            {process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY && getGoogleMapsEmbedUrl() && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Mapa</span>
                </div>
                <div className="ml-6">
                  <iframe
                    src={getGoogleMapsEmbedUrl()}
                    width="100%"
                    height="250"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="rounded-lg border"
                  />
                </div>
              </div>
            )}

            {/* Ações de navegação */}
            <div className="flex flex-wrap gap-2 pt-4 border-t">
              {getGoogleMapsUrl() && (
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                >
                  <a
                    href={getGoogleMapsUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Ver no Maps
                  </a>
                </Button>
              )}
              
              {getDirectionsUrl() && (
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                >
                  <a
                    href={getDirectionsUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Navigation className="h-4 w-4 mr-2" />
                    Como Chegar
                  </a>
                </Button>
              )}
            </div>

            {/* Observações sobre acessibilidade */}
            {event.acessibilidade && (
              <div className="space-y-2 pt-4 border-t">
                <div className="flex items-center space-x-2 text-sm">
                  <span className="font-medium">Acessibilidade</span>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-800">
                    {event.acessibilidade}
                  </p>
                </div>
              </div>
            )}

            {/* Informações de estacionamento */}
            {event.estacionamento && (
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <span className="font-medium">Estacionamento</span>
                </div>
                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm text-green-800">
                    {event.estacionamento}
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
