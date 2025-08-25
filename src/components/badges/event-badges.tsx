"use client"

import { Badge } from "@/components/ui/badge"
import { Clock, MapPin, Building } from "lucide-react"
import { cn } from "@/lib/utils"

// Badge para status do evento
interface StatusBadgeProps {
  status: 'PENDENTE' | 'CONFIRMADO' | 'ADIADO' | 'CANCELADO' | 'CONCLUIDO' | 'draft' | 'published' | 'cancelled' | 'completed'
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const statusConfig = {
    PENDENTE: {
      label: 'Pendente',
      color: 'bg-yellow-100 text-yellow-800 border-yellow-200 hover:bg-yellow-200',
      dot: 'bg-yellow-500'
    },
    CONFIRMADO: {
      label: 'Confirmado',
      color: 'bg-green-100 text-green-800 border-green-200 hover:bg-green-200',
      dot: 'bg-green-500'
    },
    ADIADO: {
      label: 'Adiado',
      color: 'bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-200',
      dot: 'bg-orange-500'
    },
    CANCELADO: {
      label: 'Cancelado',
      color: 'bg-red-100 text-red-800 border-red-200 hover:bg-red-200',
      dot: 'bg-red-500'
    },
    CONCLUIDO: {
      label: 'Concluído',
      color: 'bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-200',
      dot: 'bg-gray-500'
    },
    // Status legados
    draft: {
      label: 'Rascunho',
      color: 'bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-200',
      dot: 'bg-gray-500'
    },
    published: {
      label: 'Publicado',
      color: 'bg-green-100 text-green-800 border-green-200 hover:bg-green-200',
      dot: 'bg-green-500'
    },
    cancelled: {
      label: 'Cancelado',
      color: 'bg-red-100 text-red-800 border-red-200 hover:bg-red-200',
      dot: 'bg-red-500'
    },
    completed: {
      label: 'Concluído',
      color: 'bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-200',
      dot: 'bg-gray-500'
    }
  }

  const config = statusConfig[status] || statusConfig.PENDENTE

  return (
    <Badge variant="outline" className={cn(config.color, "flex items-center gap-1.5", className)}>
      <div className={cn("w-2 h-2 rounded-full", config.dot)} />
      {config.label}
    </Badge>
  )
}

// Badge para turno
interface TurnoBadgeProps {
  turno: 'MANHÃ' | 'TARDE' | 'NOITE'
  className?: string
}

export function TurnoBadge({ turno, className }: TurnoBadgeProps) {
  const turnoConfig = {
    MANHÃ: {
      label: 'Manhã',
      color: 'bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200',
      icon: '🌅'
    },
    TARDE: {
      label: 'Tarde',
      color: 'bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-200',
      icon: '☀️'
    },
    NOITE: {
      label: 'Noite',
      color: 'bg-purple-100 text-purple-800 border-purple-200 hover:bg-purple-200',
      icon: '🌙'
    }
  }

  const config = turnoConfig[turno]

  return (
    <Badge variant="outline" className={cn(config.color, "flex items-center gap-1.5", className)}>
      <Clock className="h-3 w-3" />
      <span className="text-xs">{config.icon}</span>
      {config.label}
    </Badge>
  )
}

// Badge para cidade
interface CityBadgeProps {
  cidade: string
  className?: string
}

export function CityBadge({ cidade, className }: CityBadgeProps) {
  return (
    <Badge variant="outline" className={cn(
      "bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-200 flex items-center gap-1.5",
      className
    )}>
      <MapPin className="h-3 w-3" />
      {cidade}
    </Badge>
  )
}

// Badge para local
interface LocalBadgeProps {
  local: string
  isOnline?: boolean
  className?: string
}

export function LocalBadge({ local, isOnline = false, className }: LocalBadgeProps) {
  return (
    <Badge variant="outline" className={cn(
      isOnline 
        ? "bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200"
        : "bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-200",
      "flex items-center gap-1.5",
      className
    )}>
      <Building className="h-3 w-3" />
      {isOnline ? 'Online' : local}
    </Badge>
  )
}

// Badge para modalidade
interface ModalityBadgeProps {
  isOnline: boolean
  className?: string
}

export function ModalityBadge({ isOnline, className }: ModalityBadgeProps) {
  return (
    <Badge variant="outline" className={cn(
      isOnline
        ? "bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200"
        : "bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200",
      "flex items-center gap-1.5",
      className
    )}>
      {isOnline ? (
        <>
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          Online
        </>
      ) : (
        <>
          <div className="w-2 h-2 rounded-full bg-blue-500" />
          Presencial
        </>
      )}
    </Badge>
  )
}

// Badge para preço
interface PriceBadgeProps {
  price: number
  className?: string
}

export function PriceBadge({ price, className }: PriceBadgeProps) {
  const isGratis = price === 0

  return (
    <Badge variant="outline" className={cn(
      isGratis
        ? "bg-green-100 text-green-800 border-green-200 hover:bg-green-200"
        : "bg-indigo-100 text-indigo-800 border-indigo-200 hover:bg-indigo-200",
      className
    )}>
      {isGratis ? 'Gratuito' : `R$ ${price.toFixed(2)}`}
    </Badge>
  )
}

// Badge para certificado
interface CertificateBadgeProps {
  available: boolean
  className?: string
}

export function CertificateBadge({ available, className }: CertificateBadgeProps) {
  if (!available) return null

  return (
    <Badge variant="outline" className={cn(
      "bg-purple-100 text-purple-800 border-purple-200 hover:bg-purple-200 flex items-center gap-1.5",
      className
    )}>
      <div className="w-2 h-2 rounded-full bg-purple-500" />
      Certificado
    </Badge>
  )
}

// Badge composto para exibir múltiplas informações
interface EventBadgesProps {
  event: {
    status: string
    turno?: string
    cidade?: string
    local_texto?: string
    is_online: boolean
    price: number
    certificate_available: boolean
  }
  showAll?: boolean
  className?: string
}

export function EventBadges({ event, showAll = false, className }: EventBadgesProps) {
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      <StatusBadge status={event.status as any} />
      
      {event.turno && (
        <TurnoBadge turno={event.turno as any} />
      )}
      
      {showAll && (
        <>
          {event.cidade && (
            <CityBadge cidade={event.cidade} />
          )}
          
          <ModalityBadge isOnline={event.is_online} />
          
          <PriceBadge price={event.price} />
          
          <CertificateBadge available={event.certificate_available} />
        </>
      )}
    </div>
  )
}
