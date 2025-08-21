# SECTI Eventos - Sistema de Gerenciamento de Eventos Educacionais

Sistema CRM moderno e dinâmico desenvolvido para a SECTI (Secretaria de Estado da Ciência, Tecnologia e Inovação) do Maranhão. Plataforma completa para organizar workshops, seminários, cursos e conferências com interface profissional e mapa interativo.

## 🚀 Funcionalidades Principais

### 📅 **Dashboard Profissional**
- **Calendário FullCalendar** com visualizações mês/semana/lista
- **Mapa Interativo Real** com MapLibre GL JS mostrando São Luís - MA
- **Navegação animada** com Framer Motion
- **Design Apple Notes** inspirado no macOS

### 🗺️ **Mapa de Eventos Inteligente**
- **Coordenadas reais** de São Luís, Maranhão
- **Pins personalizados** para SECTI Sede e Locomotiva Hub
- **Filtro automático** - apenas eventos ativos/futuros
- **Popups informativos** com detalhes dos eventos
- **Integração com Supabase** para dados em tempo real

### 📋 **Gestão Completa de Eventos**
- **CRUD completo** de eventos educacionais
- **Formulários inteligentes** com validação
- **Categorização** por cores e tipos
- **Controle de status** (Pendente, Confirmado, Adiado, etc.)
- **Gestão de participantes** e capacidade máxima

### 🎯 **Calendário de Consulta**
- **Visualização clean** para planejamento
- **Sincronização preparada** para Google Calendar
- **Exportação .ics** (em desenvolvimento)
- **Interface focada** em consulta e organização

## 📋 Status do Projeto

✅ **Totalmente Funcional** - Sistema completo em produção!

### 🎨 **Design Implementado**
- ✅ Navbar com animações e foco ativo
- ✅ Calendário profissional FullCalendar
- ✅ Mapa real com OpenStreetMap + MapLibre GL JS
- ✅ Cards responsivos e interface limpa
- ✅ Favicon personalizado com logo SECTI
- ✅ Tema único e consistente

### 🗄️ **Banco de Dados**
- ✅ Estrutura completa no Supabase
- ✅ Tabela `events` com coordenadas geográficas
- ✅ Sistema de categorias e status
- ✅ Queries otimizadas para performance
- ✅ Filtros inteligentes por data

## 🛠️ Stack Tecnológica

### Frontend
- **Next.js 15.2.4** - Framework React com App Router
- **React 19** - Biblioteca UI mais recente
- **TypeScript** - Tipagem estática robusta
- **Tailwind CSS** - Estilização utility-first
- **Framer Motion** - Animações suaves
- **Radix UI** - Componentes acessíveis

### Backend & Dados
- **Supabase** - Backend as a Service
- **PostgreSQL** - Banco de dados relacional
- **Real-time subscriptions** - Updates em tempo real

### Mapas & Calendário
- **MapLibre GL JS** - Mapas interativos open-source
- **react-big-calendar** - Componente de calendário profissional
- **moment.js** - Manipulação de datas e localização
- **FullCalendar** - Interface de calendário avançada

### Ícones & UI
- **Lucide React** - Ícones modernos
- **Shadcn/UI** - Sistema de design components
- **Geist Font** - Tipografia profissional

## 📦 Instalação e Configuração

### 1. **Clone e Instale**
```bash
git clone https://github.com/Pmelo22/secti-edu-crm.git
cd secti-edu-crm
npm install --legacy-peer-deps
```

### 2. **Configure Supabase**
O projeto já vem com credenciais configuradas:
```env
NEXT_PUBLIC_SUPABASE_URL=https://fddcowqilubimevqlgsq.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. **Execute SQL de Configuração**
```sql
-- Adicionar colunas necessárias na tabela events
ALTER TABLE events 
ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 8),
ADD COLUMN IF NOT EXISTS longitude DECIMAL(11, 8),
ADD COLUMN IF NOT EXISTS participants INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS category TEXT,
ADD COLUMN IF NOT EXISTS endereco_completo TEXT,
ADD COLUMN IF NOT EXISTS bairro TEXT,
ADD COLUMN IF NOT EXISTS cep TEXT,
ADD COLUMN IF NOT EXISTS numero TEXT;
```

### 4. **Execute o Projeto**
```bash
npm run dev
```
Acesse: http://localhost:3000

## 🎯 Como Usar

1. **Acesse a aplicação**: http://localhost:3000
2. **Configure o banco** (se ainda não fez): Clique em "Configurar DB"
3. **Crie uma conta** ou faça login
4. **Acesse o dashboard** para gerenciar eventos
5. **Crie seu primeiro evento** clicando em "Novo Evento"

## 📱 Páginas Principais

- `/` - Landing page
- `/setup-database` - Configuração do banco
- `/auth/login` - Login
- `/auth/sign-up` - Cadastro
- `/dashboard` - Dashboard principal
- `/dashboard/events/create` - Criar evento
- `/dashboard/search` - Buscar eventos

## ⚠️ Notas Técnicas

### Avisos no Console

- **Cookies Warning**: Aviso do Next.js 15 sobre a nova API de cookies (não afeta funcionamento)
- **Table Not Found**: Erro até as tabelas serem criadas no Supabase

### Compatibilidade

- **Next.js 15**: Projeto atualizado para a versão mais recente
- **React 19**: Usa as últimas funcionalidades do React
- **Node.js**: Requer versão 18+ 

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para detalhes.

## 🔗 Links Úteis

- [Documentação do Next.js](https://nextjs.org/docs)
- [Documentação do Supabase](https://supabase.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)

---

**Desenvolvido com ❤️ usando v0 by Vercel**
