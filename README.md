# SECTI-EDU CRM 🎓

<div align="center">
  <img src="public/logo.png" alt="SECTI-EDU CRM Logo" width="200" height="200">
  <p><strong>Sistema de Gerenciamento de Eventos Educacionais</strong></p>
  <p>Uma solução completa para gestão de eventos educacionais da SECTI (Secretaria de Estado da Ciência, Tecnologia e Inovação)</p>
</div>

## 📋 Sobre o Projeto

O SECTI-EDU CRM é um sistema moderno e responsivo desenvolvido para facilitar o gerenciamento de eventos educacionais. Com uma interface intuitiva e funcionalidades avançadas, o sistema permite controle completo sobre eventos, participantes, equipe e relatórios.

### ✨ Principais Funcionalidades

- 📅 **Calendário Interativo**: Visualização profissional dos eventos com múltiplas perspectivas
- 🗺️ **Mapa de Eventos**: Localização geográfica dos eventos em São Luís - MA
- 👥 **Gestão de Participantes**: Controle completo de inscrições e presença
- 🏢 **Gestão de Equipe**: Organização de responsáveis e colaboradores
- 📊 **Dashboard Analytics**: Estatísticas e métricas em tempo real
- 📱 **Design Responsivo**: Interface adaptada para desktop e mobile
- 🔒 **Sistema de Auditoria**: Rastreamento de alterações e ações
- 📄 **Relatórios**: Exportação de dados em múltiplos formatos

## 🚀 Tecnologias Utilizadas

### Frontend
- **[Next.js 15](https://nextjs.org/)** - Framework React com App Router
- **[React 19](https://react.dev/)** - Biblioteca para interfaces de usuário
- **[TypeScript](https://www.typescriptlang.org/)** - Superset JavaScript com tipagem estática
- **[Tailwind CSS](https://tailwindcss.com/)** - Framework CSS utilitário
- **[Framer Motion](https://www.framer.com/motion/)** - Biblioteca de animações

### UI Components & Design System
- **[Radix UI](https://www.radix-ui.com/)** - Componentes acessíveis e sem estilo
- **[Lucide React](https://lucide.dev/)** - Ícones SVG modernos
- **[React Hook Form](https://react-hook-form.com/)** - Formulários performáticos
- **[Zod](https://zod.dev/)** - Validação de schemas TypeScript

### Backend & Database
- **[Supabase](https://supabase.com/)** - Backend as a Service (BaaS)
- **PostgreSQL** - Banco de dados relacional
- **Real-time subscriptions** - Atualizações em tempo real

### Funcionalidades Específicas
- **[React Big Calendar](https://github.com/jquense/react-big-calendar)** - Componente de calendário avançado
- **[Recharts](https://recharts.org/)** - Gráficos e visualizações
- **[Date-fns](https://date-fns.org/)** - Manipulação de datas
- **[Sonner](https://sonner.emilkowal.ski/)** - Sistema de notificações

## 📦 Estrutura do Projeto

```
secti-edu-crm/
├── public/                     # Arquivos estáticos
│   ├── images/                # Imagens do sistema
│   └── logo.png              # Logo principal
├── src/
│   ├── app/                   # App Router (Next.js 15)
│   │   ├── auth/             # Páginas de autenticação
│   │   ├── dashboard/        # Dashboard principal
│   │   ├── eventos/          # Gestão de eventos
│   │   ├── equipe/           # Gestão de equipe
│   │   ├── calendario/       # Visualização de calendário
│   │   ├── relatorios/       # Sistema de relatórios
│   │   └── api/              # API Routes
│   ├── components/           # Componentes reutilizáveis
│   │   ├── ui/               # Componentes base (shadcn/ui)
│   │   ├── forms/            # Formulários especializados
│   │   ├── navigation/       # Componentes de navegação
│   │   ├── dashboard/        # Componentes do dashboard
│   │   └── calendar/         # Componentes de calendário
│   ├── lib/                  # Utilitários e configurações
│   │   ├── supabase/         # Cliente e queries Supabase
│   │   ├── types/            # Definições TypeScript
│   │   ├── validations/      # Schemas de validação
│   │   └── audit/            # Sistema de auditoria
│   └── hooks/                # Custom React Hooks
└── styles/                   # Estilos globais
```

## 🔧 Instalação e Configuração

### Pré-requisitos

- Node.js 18+ 
- pnpm (recomendado)
- Conta no Supabase

### 1. Clone o repositório

```bash
git clone https://github.com/Pmelo22/secti-edu-crm.git
cd secti-edu-crm
```

### 2. Instale as dependências

```bash
pnpm install
```

### 3. Configure as variáveis de ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Next.js
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
```

### 4. Configure o banco de dados

Execute as migrações no Supabase ou importe o schema do banco de dados.

### 5. Execute o projeto

```bash
# Modo desenvolvimento
pnpm dev

# Build para produção
pnpm build

# Executar em produção
pnpm start
```

O projeto estará disponível em `http://localhost:3000`

## 🎯 Funcionalidades Detalhadas

### 📅 Sistema de Eventos

- **Criação e edição** de eventos com informações completas
- **Tipos de evento**: presencial, online ou híbrido
- **Turnos**: manhã, tarde ou noite
- **Status**: pendente, confirmado, adiado, cancelado, concluído
- **Capacidade** e controle de participantes
- **Localização** com integração de mapas

### 👥 Gestão de Participantes

- **Cadastro completo** com CPF, e-mail e telefone
- **Sistema de check-in/check-out**
- **Controle de presença**
- **Proteção de dados** com mascaramento de CPF
- **Histórico de participações**

### 🏢 Gestão de Equipe

- **Cadastro de colaboradores**
- **Definição de papéis** e responsabilidades
- **Atribuição a eventos**
- **Controle de permissões**

### 📊 Dashboard e Relatórios

- **Métricas em tempo real**
- **Gráficos interativos**
- **Exportação de dados**
- **Filtros avançados**
- **Visão geral do sistema**

### 🔍 Sistema de Auditoria

- **Log de todas as ações**
- **Rastreamento de mudanças**
- **Histórico de acessos**
- **Compliance e segurança**

## 🛠️ Scripts Disponíveis

```bash
# Desenvolvimento
pnpm dev          # Inicia servidor de desenvolvimento

# Build
pnpm build        # Gera build de produção
pnpm start        # Executa build de produção

# Qualidade de código
pnpm lint         # Executa ESLint
pnpm type-check   # Verifica tipos TypeScript
```

## 🚀 Deploy

### Vercel (Recomendado)

1. Conecte seu repositório ao Vercel
2. Configure as variáveis de ambiente
3. Deploy automático a cada push

### Outras Plataformas

O projeto é compatível com:
- Netlify
- Railway
- Heroku
- AWS Amplify

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

### Padrões de Desenvolvimento

- **Commits**: Use Conventional Commits
- **Código**: Siga as regras do ESLint
- **TypeScript**: Tipagem obrigatória
- **Testes**: Adicione testes para novas funcionalidades

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👨‍💻 Desenvolvedor

**Patrick Albuquerque** - [@Pmelo22](https://github.com/Pmelo22)

## 🙏 Agradecimentos

- [Shadcn/ui](https://ui.shadcn.com/) pelos componentes base
- [Vercel](https://vercel.com/) pela plataforma de deploy
- [Supabase](https://supabase.com/) pelo backend e banco de dados
- Comunidade open source pelas bibliotecas utilizadas

---

<div align="center">
  <p>Feito com ❤️ para a SECTI - Secretaria de Estado da Ciência, Tecnologia e Inovação</p>
  <p>🌟 Se este projeto foi útil, considere dar uma estrela!</p>
</div>
