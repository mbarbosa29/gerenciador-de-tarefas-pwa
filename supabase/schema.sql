-- Schema do MVP: Gerenciador de Tarefas (sem login / acesso público)
-- Aviso: qualquer pessoa com a URL e a chave pública poderá ler, criar,
-- editar e excluir tarefas. Não armazene dados sensíveis.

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
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at
before update on public.tasks
for each row execute function public.set_updated_at();

alter table public.tasks enable row level security;

drop policy if exists "tasks_anon_select" on public.tasks;
create policy "tasks_anon_select"
  on public.tasks
  for select
  to anon
  using (true);

drop policy if exists "tasks_anon_insert" on public.tasks;
create policy "tasks_anon_insert"
  on public.tasks
  for insert
  to anon
  with check (
    char_length(trim(title)) between 1 and 140
    and char_length(description) <= 2000
    and priority in ('low', 'medium', 'high')
  );

drop policy if exists "tasks_anon_update" on public.tasks;
create policy "tasks_anon_update"
  on public.tasks
  for update
  to anon
  using (true)
  with check (
    char_length(trim(title)) between 1 and 140
    and char_length(description) <= 2000
    and priority in ('low', 'medium', 'high')
  );

drop policy if exists "tasks_anon_delete" on public.tasks;
create policy "tasks_anon_delete"
  on public.tasks
  for delete
  to anon
  using (true);
