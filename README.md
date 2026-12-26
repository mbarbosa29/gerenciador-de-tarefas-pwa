# Gerenciador de Tarefas (PWA)

Aplicativo pessoal de tarefas em português (`pt-BR`), pensado para uso diário no iPhone 11 (Safari iOS) e em outros dispositivos.

> **Aviso importante:** este MVP **não possui login**. Qualquer pessoa com a URL do app ou acesso à API poderá ler, criar, editar e excluir tarefas. Não armazene senhas, dados pessoais sensíveis ou informações confidenciais.

## Stack

- Next.js (App Router) + React + TypeScript (`strict: true`)
- Tailwind CSS v4
- Supabase (PostgreSQL via `@supabase/supabase-js`)
- `lucide-react` para ícones

## Funcionalidades do MVP

- Acesso direto à lista de tarefas, sem autenticação
- Criação, edição, conclusão/reabertura e exclusão com confirmação
- Prioridade (`Baixa`, `Média`, `Alta`) e data de vencimento em formato `DD/MM/AAAA` (sem deslocamento de fuso)
- Busca por título (com debounce) e filtros combináveis por estado e prioridade
- Ordenação determinística: pendentes antes de concluídas, vencimento mais próximo primeiro (`NULLS LAST`) e criação mais recente no desempate
- *Optimistic updates* com rollback automático em falha de rede (sem fila offline)
- Estados de carregamento (*skeletons*), estados vazios distintos e avisos de erro com ação de tentar novamente

## Rodando localmente

1. Clone o repositório e instale as dependências:

   ```bash
   npm install
   ```

2. Copie o arquivo de exemplo de ambiente e preencha com as credenciais públicas do seu projeto Supabase:

   ```bash
   cp .env.example .env.local
   ```

   No PowerShell (Windows):

   ```powershell
   Copy-Item .env.example .env.local
   ```

   Variáveis necessárias em `.env.local`:

   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

   Nunca use nem exponha `SUPABASE_SERVICE_ROLE_KEY`.

3. No painel do Supabase, abra o **SQL Editor** e execute o conteúdo de [`supabase/schema.sql`](supabase/schema.sql).

   O script cria a tabela `tasks`, o índice de ordenação, o trigger `set_updated_at`, habilita RLS e define políticas explícitas para `anon` (`SELECT`, `INSERT`, `UPDATE`, `DELETE`).

4. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

## Scripts úteis

- `npm run dev` — servidor de desenvolvimento
- `npm run typecheck` — verificação de tipos TypeScript
- `npm run lint` — ESLint
- `npm run build` — build de produção

## Deploy na Vercel

1. Envie o repositório para o GitHub (confira `git status` para garantir que `.env.local` não esteja versionado).
2. Importe o repositório na Vercel.
3. Configure as mesmas variáveis de ambiente do `.env.local` nas configurações do projeto na Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Faça o deploy.

## Instalação no iPhone 11 (Safari iOS)

1. Abra a URL publicada no **Safari**.
2. Toque no botão **Compartilhar**.
3. Selecione **“Adicionar à Tela de Início”**.
4. Confirme tocando em **Adicionar**.
