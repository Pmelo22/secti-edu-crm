import { 
  Bot, 
  Printer, 
  Palette, 
  Gamepad2, 
  Monitor, 
  Code, 
  Video, 
  Brain,
  Zap,
  TrendingUp,
  LucideIcon
} from 'lucide-react'

export interface Category {
  id: string
  name: string
  icon: LucideIcon
  color: string
  description: string
}

// Categorias simplificadas baseadas no banco de dados
export const CATEGORIES: Category[] = [
  {
    id: 'robotica',
    name: 'Robótica',
    icon: Bot,
    color: '#10B981', // Verde
    description: 'Robótica educacional e maker'
  },
  {
    id: 'inteligencia-artificial',
    name: 'Inteligência Artificial',
    icon: Brain,
    color: '#FF6B35', // Laranja
    description: 'IA generativa e machine learning'
  },
  {
    id: 'games',
    name: 'Games',
    icon: Gamepad2,
    color: '#9B59B6', // Roxo
    description: 'Desenvolvimento e criação de jogos'
  },
  {
    id: 'informatica',
    name: 'Informática',
    icon: Monitor,
    color: '#3498DB', // Azul
    description: 'Informática básica e digital literacy'
  },
  {
    id: 'design',
    name: 'Design',
    icon: Palette,
    color: '#8B5CF6', // Roxo claro
    description: 'Design gráfico e criação visual'
  },
  {
    id: 'programacao',
    name: 'Programação',
    icon: Code,
    color: '#3B82F6', // Azul forte
    description: 'Programação e desenvolvimento'
  },
  {
    id: 'impressao-3d',
    name: 'Impressão 3D',
    icon: Printer,
    color: '#F59E0B', // Amarelo
    description: 'Modelagem e impressão 3D'
  },
  {
    id: 'eletronica',
    name: 'Eletrônica',
    icon: Zap,
    color: '#EF4444', // Vermelho
    description: 'Eletrônica básica e circuitos'
  },
  {
    id: 'empreendedorismo',
    name: 'Empreendedorismo',
    icon: TrendingUp,
    color: '#06B6D4', // Cyan
    description: 'Empreendedorismo e inovação'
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

// Função para gerar SVG paths dos ícones das categorias (ícones específicos e reconhecíveis)
export function getCategoryIconSvgPath(categoryName: string): string {
  const iconPaths: { [key: string]: string } = {
    // 🤖 Robótica - ícone de robô
    'Robótica': '<path d="M12 2a2 2 0 0 1 2 2v2h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-3v2a2 2 0 0 1-2 2v3a1 1 0 0 1-2 0v-3a2 2 0 0 1-2-2v-2H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3V4a2 2 0 0 1 2-2z"/><circle cx="9" cy="8" r="1"/><circle cx="15" cy="8" r="1"/><path d="M9 12h6"/>',
    
    // 🧠 Inteligência Artificial - ícone de cérebro/neurônio
    'Inteligência Artificial': '<path d="M12 3a6 6 0 0 0-6 6c0 4 3 5.5 6 5.5s6-1.5 6-5.5a6 6 0 0 0-6-6z"/><path d="M8 10.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/><path d="M16 10.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/><path d="M12 16v3"/><path d="M8 19h8"/>',
    
    // 🎮 Games - ícone de controle de jogo
    'Games': '<path d="M6 12h4m4 0h4m-2-6v4m0 4v4"/><rect x="2" y="8" width="20" height="8" rx="4"/><circle cx="8" cy="12" r="1"/><circle cx="16" cy="10" r="1"/><circle cx="16" cy="14" r="1"/>',
    
    // 💻 Informática - ícone de computador/monitor
    'Informática': '<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 20h8"/><path d="M12 18v2"/><circle cx="8" cy="10" r="1"/><circle cx="16" cy="10" r="1"/><path d="M6 14h12"/>',
    
    // 🎨 Design - ícone de paleta de cores
    'Design': '<path d="M12 2a10 10 0 1 0 10 10 1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1 7 7 0 1 1 7-7 1 1 0 0 1 1 1v2a1 1 0 0 1-1 1z"/><circle cx="7" cy="9" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="16" cy="10" r="1"/><circle cx="9" cy="13" r="1"/>',
    
    // 💻 Programação - ícone de código
    'Programação': '<path d="M16 18l6-6-6-6"/><path d="M8 6l-6 6 6 6"/><path d="M10 4l4 16"/>',
    
    // 🖨️ Impressão 3D - ícone de impressora 3D
    'Impressão 3D': '<path d="M17 17h2a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h2"/><path d="M19 17v2a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-2"/><circle cx="17" cy="9" r="1"/><path d="M7 7h10"/><path d="M7 17h10"/>',
    
    // ⚡ Eletrônica - ícone de raio/circuito
    'Eletrônica': '<path d="M11 4H7L3 14h4l-2 6 9-10h-4l2-6z"/><circle cx="18" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M16 6h-2"/><path d="M16 18h-2"/>',
    
    // 📈 Empreendedorismo - ícone de gráfico crescente
    'Empreendedorismo': '<path d="M3 3v18h18"/><path d="m7 12 4-4 4 4 4-4"/><circle cx="7" cy="12" r="1"/><circle cx="11" cy="8" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="19" cy="8" r="1"/>'
  }
  
  return iconPaths[categoryName] || iconPaths['Informática'] // fallback para informática
}
