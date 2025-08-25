import { 
  Cpu, 
  Printer, 
  Palette, 
  Gamepad2, 
  Monitor, 
  Cog, 
  Video, 
  Brain,
  LucideIcon
} from 'lucide-react'

export interface Category {
  id: string
  name: string
  icon: LucideIcon
  color: string
  description: string
}

// Novas categorias definidas pelo usuário
export const CATEGORIES: Category[] = [
  {
    id: 'robotica-basica',
    name: 'Oficina de Robótica (Básica e/ou Avançada)',
    icon: Cpu,
    color: '#3B82F6', // Azul
    description: 'Robótica educacional básica e avançada'
  },
  {
    id: 'impressao-3d',
    name: 'Oficina de Impressão 3D',
    icon: Printer,
    color: '#EF4444', // Vermelho
    description: 'Modelagem e impressão 3D'
  },
  {
    id: 'canva',
    name: 'Oficina de Canva',
    icon: Palette,
    color: '#8B5CF6', // Roxo
    description: 'Design gráfico com Canva'
  },
  {
    id: 'games',
    name: 'Oficina de Games',
    icon: Gamepad2,
    color: '#10B981', // Verde
    description: 'Desenvolvimento e criação de jogos'
  },
  {
    id: 'informatica-basica',
    name: 'Oficina de Informática Básica',
    icon: Monitor,
    color: '#F59E0B', // Amarelo
    description: 'Conceitos básicos de informática'
  },
  {
    id: 'robotica-maker',
    name: 'Robótica Maker',
    icon: Cog,
    color: '#EC4899', // Rosa
    description: 'Robótica maker e projetos DIY'
  },
  {
    id: 'video-canva',
    name: 'Criação de Vídeos com Canva',
    icon: Video,
    color: '#06B6D4', // Cyan
    description: 'Edição e criação de vídeos'
  },
  {
    id: 'ia-generativa',
    name: 'Oficina de IA Generativa',
    icon: Brain,
    color: '#84CC16', // Lima
    description: 'Inteligência artificial generativa'
  }
]

// Função para buscar categoria por ID
export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find(cat => cat.id === id)
}

// Função para buscar categoria por nome
export function getCategoryByName(name: string): Category | undefined {
  return CATEGORIES.find(cat => cat.name === name)
}

// Lista simples de nomes para compatibilidade
export const CATEGORY_NAMES = CATEGORIES.map(cat => cat.name)

// Mapeamento para ícones do mapa
export function getCategoryIcon(categoryName: string): {
  icon: LucideIcon
  color: string
} {
  const category = getCategoryByName(categoryName)
  return {
    icon: category?.icon || Monitor,
    color: category?.color || '#6B7280'
  }
}

// Função para gerar SVG paths dos ícones das categorias
export function getCategoryIconSvgPath(categoryName: string): string {
  const iconPaths: { [key: string]: string } = {
    'Oficina de Robótica (Básica e/ou Avançada)': '<path d="M3 19v-8.93a2 2 0 0 1 .89-1.664l7-4.666a2 2 0 0 1 2.22 0l7 4.666A2 2 0 0 1 21 10.07V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Zm5-7a2 2 0 1 0 4 0 2 2 0 0 0-4 0Zm6 4a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"/>',
    'Oficina de Impressão 3D': '<path d="M6 9a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V9Z"/><path d="M4 7h16v2H4V7Z"/><path d="M6 15h12v2a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-2Z"/>',
    'Oficina de Canva': '<path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2ZM8 17l4-8 4 8H8Z"/><circle cx="12" cy="7" r="2"/>',
    'Oficina de Games': '<path d="M6 12h4m4 0h4m-2-6v4m0 4v4"/><rect x="2" y="8" width="20" height="8" rx="4"/>',
    'Oficina de Informática Básica': '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M10 4v16M6 8h12M6 16h12"/>',
    'Robótica Maker': '<path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="m19.5 8.5-1.414-1.414L16 9.172V7a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2.172L5.914 7.086 4.5 8.5l2.086 2.086L4.5 12.5l1.414 1.414L8 11.828V14a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.172l2.086 2.086L19.5 12.5l-2.086-2.086L19.5 8.5Z"/>',
    'Criação de Vídeos com Canva': '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z"/>',
    'Oficina de IA Generativa': '<path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-5 0V4.5A2.5 2.5 0 0 1 9.5 2Z"/><path d="M14.5 8.5a2.5 2.5 0 0 1 5 0v7a2.5 2.5 0 0 1-5 0v-7Z"/><path d="M2 12.5a2.5 2.5 0 0 1 5 0v7a2.5 2.5 0 0 1-5 0v-7Z"/>'
  }
  
  return iconPaths[categoryName] || iconPaths['Oficina de Informática Básica'] // fallback
}
