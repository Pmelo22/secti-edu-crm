import Image from 'next/image'

interface CustomIconProps {
  className?: string
  size?: number
}

export function CalendarIcon({ className = "h-5 w-5", size }: CustomIconProps) {
  const iconSize = size || 20 // default 20px para h-5 w-5
  
  return (
    <Image
      src="/images/calendar.png"
      alt="Calendário"
      width={iconSize}
      height={iconSize}
      className={className}
      style={{ objectFit: 'contain' }}
    />
  )
}

export function MapPinIcon({ className = "h-5 w-5", size }: CustomIconProps) {
  const iconSize = size || 20 // default 20px para h-5 w-5

  return (
    <Image
      src="/images/pin.png"
      alt="Localização"
      width={iconSize}
      height={iconSize}
      className={className}
      style={{ objectFit: 'contain' }}
    />
  )
}
