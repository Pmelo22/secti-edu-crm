import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import './globals.css'
import { Toaster } from "@/components/ui/toaster"
import { MainNavigation, MobileNavigation } from "@/components/navigation/main-navigation"

export const metadata: Metadata = {
  title: 'SECTI Eventos - Sistema de Gerenciamento de Eventos Educacionais',
  description: 'Sistema completo para gestão de eventos educacionais da SECTI',
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body>
        <div className="min-h-screen flex flex-col">
          {/* Navegação principal */}
          <MainNavigation />
          
          {/* Conteúdo principal */}
          <main className="flex-1 bg-background">
            {children}
          </main>
          
          {/* Navegação mobile (bottom) */}
          <MobileNavigation />
        </div>
        
        <Toaster />
      </body>
    </html>
  )
}
