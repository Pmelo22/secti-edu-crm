"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  BarChart3,
  Calendar,
  List,
  Users,
  FileText,
  Plus
} from "lucide-react"

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: BarChart3,
    description: "Visão geral dos eventos"
  },
  {
    name: "Calendário",
    href: "/calendario",
    icon: Calendar,
    description: "Criar e gerenciar eventos"
  },
  {
    name: "Eventos",
    href: "/eventos",
    icon: List,
    description: "Lista de todos os eventos"
  },
  {
    name: "Equipe",
    href: "/equipe",
    icon: Users,
    description: "Gerenciar funcionários"
  },
  {
    name: "Relatórios",
    href: "/relatorios",
    icon: FileText,
    description: "Exportações e análises"
  }
]

interface MainNavigationProps {
  className?: string
}

export function MainNavigation({ className }: MainNavigationProps) {
  const pathname = usePathname()

  return (
    <nav className={cn("bg-white border-b border-gray-200 shadow-sm", className)}>
      <div className="px-6">
        <div className="flex h-16 items-center justify-between">
          {/* Logo - Aligned to left with margin from edge */}
          <div className="flex items-center">
            <Link href="/dashboard" className="flex items-center space-x-3">
              <div className="flex h-10 w-10 items-center justify-center">
                <Image 
                  src="/logo.png" 
                  alt="SECTI Logo" 
                  width={40} 
                  height={40} 
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-xl text-gray-900 tracking-tight">Eixo Educação</span>
                <span className="text-xs text-gray-500 font-medium">Plataforma de Eventos</span>
              </div>
            </Link>
          </div>

          {/* Navigation Links - Perfectly centered */}
          <div className="absolute left-1/2 transform -translate-x-1/2">
            <div className="flex items-center space-x-2 bg-gray-50 rounded-xl p-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link key={item.href} href={item.href}>
                    <div
                      className={cn(
                        "relative flex items-center space-x-2 h-10 px-6 rounded-lg text-sm font-medium transition-all duration-300 ease-in-out",
                        isActive 
                          ? "bg-white text-blue-700 shadow-sm" 
                          : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
                      )}
                    >
                      <item.icon className={cn(
                        "h-4 w-4 transition-all duration-300",
                        isActive && "scale-110"
                      )} />
                      <span className="relative">
                        {item.name}
                        {isActive && (
                          <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
                        )}
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Action Buttons - Right side */}
          <div className="flex items-center">
            {/* User Avatar/Profile */}
            <div className="flex items-center space-x-2">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center border shadow-sm">
                <span className="text-sm font-semibold text-gray-700">MA</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}

// Navegação mobile (sidebar)
interface MobileNavigationProps {
  className?: string
}

export function MobileNavigation({ className }: MobileNavigationProps) {
  const pathname = usePathname()

  return (
    <div className={cn("md:hidden border-t bg-background", className)}>
      <div className="grid grid-cols-5 gap-1 p-2">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant={isActive ? "secondary" : "ghost"}
                size="sm"
                className={cn(
                  "flex flex-col items-center space-y-1 h-auto p-2",
                  isActive && "bg-secondary"
                )}
              >
                <item.icon className="h-4 w-4" />
                <span className="text-xs">{item.name}</span>
              </Button>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

// Breadcrumb para navegação contextual
interface BreadcrumbProps {
  items: Array<{
    label: string
    href?: string
  }>
  className?: string
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav className={cn("flex items-center space-x-2 text-sm text-muted-foreground", className)}>
      {items.map((item, index) => (
        <div key={index} className="flex items-center space-x-2">
          {index > 0 && <span>/</span>}
          {item.href ? (
            <Link 
              href={item.href}
              className="hover:text-foreground transition-colors"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-foreground font-medium">{item.label}</span>
          )}
        </div>
      ))}
    </nav>
  )
}

// Header da página com título e ações
interface PageHeaderProps {
  title: string
  description?: string
  breadcrumb?: Array<{ label: string; href?: string }>
  actions?: React.ReactNode
  className?: string
}

export function PageHeader({ 
  title, 
  description, 
  breadcrumb, 
  actions, 
  className 
}: PageHeaderProps) {
  return (
    <div className={cn("space-y-4 pb-6", className)}>
      {breadcrumb && <Breadcrumb items={breadcrumb} />}
      
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          {description && (
            <p className="text-muted-foreground">{description}</p>
          )}
        </div>
        
        {actions && (
          <div className="flex items-center space-x-2">
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}
