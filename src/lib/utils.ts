import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return '-'
  
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  } catch {
    return dateString
  }
}

export function formatTime(timeString: string | null | undefined): string {
  if (!timeString) return '-'
  
  try {
    // Se já está no formato HH:MM, retorna assim
    if (/^\d{2}:\d{2}$/.test(timeString)) {
      return timeString
    }
    
    // Se tem segundos, remove
    if (/^\d{2}:\d{2}:\d{2}$/.test(timeString)) {
      return timeString.substring(0, 5)
    }
    
    return timeString
  } catch {
    return timeString
  }
}

export function formatDateTime(dateString: string | null | undefined, timeString?: string | null): string {
  const date = formatDate(dateString)
  const time = formatTime(timeString)
  
  if (date === '-' && time === '-') return '-'
  if (date === '-') return time
  if (time === '-') return date
  
  return `${date} às ${time}`
}
