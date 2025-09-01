"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/hooks/use-auth"
import { NotificationService } from "@/lib/notifications/notification-service"
import {
  BarChart3,
  Calendar,
  List,
  Users,
  FileText,
  Plus,
  LogOut,
  User,
  Settings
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
  const router = useRouter()
  const { user, logout } = useAuth()

  const handleLogout = async () => {
    try {
      await logout()
      NotificationService.auth.logoutSuccess()
      router.push('/login')
    } catch (error) {
      NotificationService.error(
        'Erro no logout',
        'Ocorreu um erro ao sair'
      )
    }
  }

  // Se não há usuário logado, não renderizar navegação
  if (!user) {
    return null
  }

  // Gerar iniciais do usuário
  const getInitials = (nome: string) => {
    return nome
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <nav className={cn("bg-white border-b border-gray-200 shadow-sm hidden md:block", className)}>
      <div className="px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between">
          {/* Logo - Responsive */}
          <div className="flex items-center min-w-0">
            <Link href="/dashboard" className="flex items-center space-x-3">
              <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center flex-shrink-0">
                <Image 
                  src="/logo.png" 
                  alt="SECTI Logo" 
                  width={40} 
                  height={40} 
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-bold text-lg sm:text-xl text-gray-900 tracking-tight truncate">
                  Eixo Educação
                </span>
                <span className="text-xs text-gray-500 font-medium hidden sm:block truncate">
                  Plataforma de Eventos
                </span>
              </div>
            </Link>
          </div>

          {/* Navigation Links - Hidden on small screens, centered on larger */}
          <div className="hidden lg:flex absolute left-1/2 transform -translate-x-1/2">
            <div className="flex items-center space-x-2 bg-gray-50 rounded-xl p-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link key={item.href} href={item.href}>
                    <div
                      className={cn(
                        "relative flex items-center space-x-2 h-10 px-4 xl:px-6 rounded-lg text-sm font-medium transition-all duration-300 ease-in-out",
                        isActive 
                          ? "bg-white text-blue-700 shadow-sm" 
                          : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
                      )}
                    >
                      <item.icon className={cn(
                        "h-4 w-4 transition-all duration-300",
                        isActive && "scale-110"
                      )} />
                      <span className="relative whitespace-nowrap">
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
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl p-0">
                  <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center border shadow-sm hover:shadow-md transition-shadow">
                    <span className="text-xs sm:text-sm font-semibold text-blue-700">
                      {getInitials(user.nome)}
                    </span>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56 sm:w-64" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none truncate">{user.nome}</p>
                    <p className="text-xs leading-none text-muted-foreground truncate">
                      {user.cargo}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground truncate">
                      @{user.username}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/equipe" className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    Meu Perfil
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  Configurações
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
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
  const { user } = useAuth()

  // Se não há usuário logado, não renderizar navegação
  if (!user) {
    return null
  }

  return (
    <div className={cn("md:hidden fixed bottom-0 left-0 right-0 z-50", className)}>
      {/* Gradient background for better visual separation */}
      <div className="bg-gradient-to-t from-background via-background to-transparent h-2" />
      
      <div className="bg-background border-t border-border">
        <div className="safe-area-pb">
          <div className="grid grid-cols-5 gap-1 p-2">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link key={item.href} href={item.href} className="block">
                  <div
                    className={cn(
                      "flex flex-col items-center justify-center space-y-1 p-2 rounded-lg min-h-[60px] transition-all duration-200",
                      isActive 
                        ? "bg-primary/10 text-primary" 
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    )}
                  >
                    <item.icon className={cn(
                      "h-5 w-5 transition-all duration-200",
                      isActive && "scale-110"
                    )} />
                    <span className={cn(
                      "text-xs font-medium text-center leading-tight",
                      isActive && "font-semibold"
                    )}>
                      {item.name}
                    </span>
                    {isActive && (
                      <div className="w-4 h-0.5 bg-primary rounded-full" />
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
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
    <div className={cn("space-y-4 pb-4 sm:pb-6", className)}>
      {breadcrumb && <Breadcrumb items={breadcrumb} />}
      
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-start sm:justify-between sm:space-y-0">
        <div className="space-y-1 min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight truncate">{title}</h1>
          {description && (
            <p className="text-sm sm:text-base text-muted-foreground">{description}</p>
          )}
        </div>
        
        {actions && (
          <div className="flex items-center space-x-2 flex-shrink-0">
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}
