# CRM Educacional

Sistema CRM moderno e dinâmico para organizar workshops, seminários, cursos e conferências. Desenvolvido com Next.js, Supabase e TypeScript.

## 🚀 Funcionalidades

- **Gestão de Eventos**: Crie, edite e gerencie eventos educacionais
- **Controle de Participantes**: Gerencie inscrições e participantes
- **Categorização**: Organize eventos por categorias e tags
- **Dashboard Analytics**: Visualize estatísticas e métricas
- **Sistema de Autenticação**: Login seguro com Supabase
- **Interface Responsiva**: Design moderno com Tailwind CSS

## 📋 Status do Projeto

✅ **Funcional** - O projeto está rodando corretamente!

### ⚠️ Configuração Necessária

Para funcionar completamente, você precisa configurar o banco de dados:

1. **Acesse**: http://localhost:3000/setup-database
2. **Siga as instruções** para criar as tabelas no Supabase
3. **Execute o script SQL** fornecido na página

## 🛠️ Tecnologias Utilizadas

- **Next.js 15** - Framework React
- **Supabase** - Backend as a Service
- **TypeScript** - Tipagem estática
- **Tailwind CSS** - Estilização
- **Radix UI** - Componentes acessíveis
- **Lucide React** - Ícones

## 📦 Instalação

1. **Clone o repositório**:
   ```bash
   git clone https://github.com/Pmelo22/secti-edu-crm.git
   cd secti-edu-crm
   ```

2. **Instale as dependências**:
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Configure as variáveis de ambiente**:
   - O arquivo `.env.local` já está configurado com credenciais do Supabase
   - Se necessário, atualize com suas próprias credenciais

4. **Execute o projeto**:
   ```bash
   npm run dev
   ```

5. **Acesse**: http://localhost:3000

## 🗄️ Configuração do Banco de Dados

**IMPORTANTE**: Para usar todas as funcionalidades, você precisa criar as tabelas do banco:

1. Visite: http://localhost:3000/setup-database
2. Siga as instruções para configurar o Supabase
3. Execute o script SQL fornecido

### Estrutura do Banco

- `event_categories` - Categorias de eventos
- `educational_events` - Eventos principais
- `event_registrations` - Inscrições
- `event_tags` - Tags para eventos
- `event_tag_relations` - Relacionamentos de tags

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
