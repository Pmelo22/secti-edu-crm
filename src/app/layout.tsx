import type { Metadata, Viewport } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import './globals.css'
import { Toaster } from 'sonner'
import { MainNavigation, MobileNavigation } from "@/components/navigation/main-navigation"
import { AuthProvider } from "@/hooks/use-auth"
import { RouteGuard } from "@/components/auth/route-guard"

export function generateMetadata(): Metadata {
  return {
    title: 'SECTI Eventos - Sistema de Gerenciamento de Eventos Educacionais',
    description: 'Sistema completo para gestão de eventos educacionais da SECTI',
    icons: {
      icon: '/logo.png',
      shortcut: '/logo.png',
      apple: '/logo.png',
    },
    // Otimizações SEO e performance
    keywords: ['SECTI', 'eventos', 'educação', 'São Luís', 'Maranhão'],
    authors: [{ name: 'SECTI' }],
    themeColor: [
      { media: '(prefers-color-scheme: light)', color: '#3b82f6' },
      { media: '(prefers-color-scheme: dark)', color: '#1e40af' }
    ],
  }
}

export function generateViewport(): Viewport {
  return {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html 
      lang="pt-BR" 
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <head>
        {/* Preload das fontes críticas */}
        <link 
          rel="preload" 
          href="/logo.png" 
          as="image"
          type="image/png"
        />
        {/* DNS prefetch para recursos externos */}
        <link rel="dns-prefetch" href="//unpkg.com" />
        <link rel="preconnect" href="//unpkg.com" crossOrigin="anonymous" />
      </head>
      <body className={`${GeistSans.className} antialiased`}>
        <AuthProvider>
          <RouteGuard>
            <div className="min-h-screen flex flex-col">
              {/* Navegação principal */}
              <MainNavigation />
              
              {/* Conteúdo principal com padding bottom para navegação mobile */}
              <main className="flex-1 bg-background pb-20 md:pb-0">
                {children}
              </main>
              
              {/* Navegação mobile (bottom) - fixa */}
              <MobileNavigation />
            </div>
          </RouteGuard>
        </AuthProvider>
        
        <Toaster 
          position="top-right"
          richColors
          expand
          visibleToasts={5}
          duration={4000}
          closeButton
        />
      </body>
    </html>
  )
}
