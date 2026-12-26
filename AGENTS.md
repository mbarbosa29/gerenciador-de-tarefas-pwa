# Gerenciador de Tarefas — contexto e arquitetura

## Objetivo

Criar um app pessoal de tarefas, em português (`pt-BR`), para uso no iPhone 11 (Safari iOS) e em outros dispositivos. O produto é uma PWA hospedada na Vercel, com banco PostgreSQL no Supabase, código versionado no GitHub e **sem login**. Não é um app nativo da App Store.

> Aviso de exposição: os dados **não** são privados. Qualquer pessoa com a URL ou acesso à API poderá ler, criar, editar ou excluir tarefas. Não armazenar senhas, dados pessoais sensíveis ou informações confidenciais.

## Princípios e engenharia

- **Mobile-first e acessibilidade:** alvos de toque de no mínimo `44x44px`, contraste adequado, suporte a `prefers-reduced-motion`, foco visível e regiões `aria-live` para feedback de ações.
- **Direção visual (sem cara de IA):** evitar estética genérica de template/LLM (sem gradientes roxo/ciano/neon, sem *glassmorphism* decorativo, sem excesso de sombras difusas, sem *hero* inflado e sem emojis como ícones de UI). Preferir superfície limpa, hierarquia tipográfica clara, separação por contraste/bordas sutis e densidade útil para uso diário no celular.
- **Idioma:** configurar `pt-BR` em todo o app, incluindo `<html lang="pt-BR">`.
- **Datas em pt-BR e sem bug de fuso:** no banco e na API, manter `due_date` no padrão ISO (`YYYY-MM-DD`). Na interface, formatar explicitamente no padrão brasileiro (`DD/MM/AAAA`, ou rótulos relativos como `Hoje` / `Amanhã`) sem usar `new Date("YYYY-MM-DD")` direto em UTC (fazer parse manual de ano/mês/dia ou `timeZone: "America/Sao_Paulo"` para evitar deslocamento de -1 dia).
- **Stack:** Next.js (App Router), React, TypeScript estrito (`strict: true`), Tailwind CSS. Evitar dependências desnecessárias.
- **Escopo:** manter o MVP estrito; não adicionar autenticação, multi-usuário, notificações push complexas ou recursos não solicitados.
- **Separação de camadas:**
  - UI: componentes pequenos e composicionais (`src/components/`), sem SQL ou regra de ordenação embutida no JSX.
  - Domínio/Validação: schemas e tipos explícitos (`src/types/task.ts`, `src/lib/validation.ts`), limites de tamanho (ex.: `title` até 140 chars, `description` até 2000 chars).
  - Dados/API: Route Handlers (`src/app/api/tasks/...`) ou camada server-side encapsulada para padronizar códigos HTTP, mensagens de erro em `pt-BR` e evitar vazar detalhes internos do Postgres.
- **Resiliência e estados:** exibir *skeletons* no carregamento inicial, estados vazios distintos e banners/toasts de erro com ação de tentar novamente. Aplicar *optimistic updates* com **rollback automático** se a gravação falhar.
- **Segurança de segredos:** nunca expor `SUPABASE_SERVICE_ROLE_KEY` no cliente, repositório ou logs.
- **Qualidade antes de concluir:** rodar `typecheck`, `lint`, testes (se houver) e `build`, corrigindo regressões.

## Plataforma, implantação e acesso

- Repositório Git pronto para deploy na Vercel.
- Sem login, cadastro, sessão ou middleware de auth.
- `.env.example` apenas com placeholders:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (ou chave pública equivalente do Supabase)
- **Supabase RLS:** manter RLS habilitado na tabela `tasks` com políticas explícitas para `anon` (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) se o acesso direto for necessário; caso use Route Handlers no servidor, documentar claramente o modelo público e incluir validação de payload.
- Documentar configuração idêntica em `.env.local` e nas variáveis da Vercel. Nunca afirmar que o deploy ocorreu sem confirmação.

## Repositório GitHub e `.gitignore`

- **Criação obrigatória do `.gitignore`:** garantir um arquivo `.gitignore` na raiz do repositório antes do primeiro commit, ignorando no mínimo:
  - Dependências e builds: `node_modules/`, `.next/`, `out/`, `build/`, `dist/`, `.vercel/`
  - Variáveis de ambiente e segredos: `.env`, `.env.local`, `.env.development.local`, `.env.test.local`, `.env.production.local`, `*.pem`, `*.key`
  - Logs e caches: `npm-debug.log*`, `yarn-debug.log*`, `yarn-error.log*`, `pnpm-debug.log*`, `*.tsbuildinfo`, `coverage/`
  - Arquivos de sistema/IDE: `.DS_Store`, `Thumbs.db`, `.vscode/*` (permitindo apenas `.vscode/extensions.json` se desejado), `.idea/`
- **Versionamento de ambiente:** manter `.env.example` versionado (com chaves vazias/placeholders) e garantir que `.env.local` **nunca** seja commitado.
- **Sem dados reais no código:** não incluir URL real do Supabase, chaves, IDs pessoais ou tarefas pessoais em código, comentários, testes ou seeds SQL.
- **Documentação pública (`README.md`):** incluir resumo do projeto, stack, aviso de que o MVP não tem login, instruções para rodar localmente (clonar, instalar, copiar `.env.example` para `.env.local`, aplicar SQL no Supabase), deploy na Vercel e instalação no iPhone 11.
- **Boas práticas de Git:** commits objetivos (ex.: `feat: cria CRUD de tarefas`, `chore: adiciona .gitignore e manifest PWA`) e conferir `git status` / `git diff --staged` antes de `git push`.

## PWA e iPhone 11

- Manifest válido (`name`, `short_name`, `start_url: "/"`, `display: "standalone"`, `background_color`, `theme_color`, ícones `192x192` e `512x512`, `maskable` quando aplicável) + `apple-touch-icon` e meta tags Apple.
- `viewport` com `viewport-fit=cover`; respeitar `env(safe-area-inset-top)` e `env(safe-area-inset-bottom)` em barras fixas e modais/sheets.
- **Comportamento de rede:** manter **sem fila de sincronização offline** (sem conflitos de merge local/remoto); se a rede cair, falhar explicitamente e orientar reconexão.
- Instalação no iPhone 11: abrir no Safari > Compartilhar > **“Adicionar à Tela de Início”**.

## Funcionalidades do MVP

1. Abrir direto na tela de tarefas sem login.
2. Listar tarefas com título, descrição opcional, prioridade (`low`/`medium`/`high` exibida como `baixa`/`média`/`alta`), vencimento opcional (formatado em `DD/MM/AAAA` sem bug de fuso) e estado.
3. Criar e editar tarefas (título obrigatório, trim e limite de caracteres).
4. Concluir/reabrir e excluir tarefas com confirmação explícita.
5. Pesquisar por título (debounce curto no cliente) e filtrar por estado (`todas`/`pendentes`/`concluídas`) e prioridade (`todas`/`baixa`/`média`/`alta`).
6. Combinar busca e filtros sem mutar os registros persistidos.
7. Ordenação determinística:
   - Pendentes (`completed = false`) antes de concluídas (`completed = true`).
   - Entre pendentes: vencimento mais próximo primeiro (`due_date ASC NULLS LAST`).
   - Desempate: criação mais recente (`created_at DESC`).
   - Concluídas: `updated_at DESC` (ou `created_at DESC` consistente).
8. Estados vazios distintos: sem tarefas cadastradas vs. nenhum item para o filtro/busca atual.
9. Persistência no Supabase refletida após recarregar a página.

## Modelo de dados e contrato

Tabela `tasks` no Supabase:

```sql
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 140),
  description text not null default '' check (char_length(description) <= 2000),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  due_date date null,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tasks_list_idx
  on public.tasks (completed, due_date asc nulls last, created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at
before update on public.tasks
for each row execute function public.set_updated_at(); 
- **Direção visual (sem cara de IA):** evitar estética genérica de template/LLM (sem gradientes roxo/ciano/neon, sem *glassmorphism* decorativo, sem excesso de sombras difusas, sem *hero* inflado e sem emojis como ícones de UI). Preferir superfície limpa, hierarquia tipográfica clara, separação por contraste/bordas sutis e densidade útil para uso diário no celular.