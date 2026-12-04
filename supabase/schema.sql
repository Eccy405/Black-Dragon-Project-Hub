-- ============================================================================
-- Black Dragon Project Hub - Esquema PostgreSQL + RLS para Supabase
-- ============================================================================
-- Instrucciones:
-- 1. Abre tu proyecto en Supabase Dashboard -> SQL Editor.
-- 2. Crea una nueva consulta, pega todo este script y presiona "Run".
-- ============================================================================

-- Habilitar extensión para generación de UUIDs (normalmente activa en Supabase)
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Tabla: projects
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  category text not null default 'General',
  status text not null default 'idea'
    check (status in ('idea', 'prompt_ready', 'in_progress', 'deployed')),
  priority text not null default 'medium'
    check (priority in ('high', 'medium', 'low')),
  stack text[] not null default '{}',
  github_url text,
  live_url text,
  gemini_chat_url text,
  description text not null default '',
  notes_prompt text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Migración idempotente por si la tabla ya existía sin `description`
alter table public.projects
  add column if not exists description text not null default '';

-- Índices para consultas rápidas por usuario y filtros
create index if not exists idx_projects_user_id on public.projects(user_id);
create index if not exists idx_projects_status on public.projects(status);
create index if not exists idx_projects_updated_at on public.projects(updated_at desc);

-- Función y trigger para actualizar updated_at automáticamente
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row
  execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 2. Tabla: subtasks
-- ----------------------------------------------------------------------------
create table if not exists public.subtasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  is_completed boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_subtasks_project_id on public.subtasks(project_id);
create index if not exists idx_subtasks_user_id on public.subtasks(user_id);
create index if not exists idx_subtasks_position on public.subtasks(project_id, position);

-- ----------------------------------------------------------------------------
-- 3. Row Level Security (RLS) estricto por usuario
-- ----------------------------------------------------------------------------
alter table public.projects enable row level security;
alter table public.subtasks enable row level security;

-- Permisos base para usuarios autenticados (filtrados por RLS)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.projects to authenticated;
grant select, insert, update, delete on public.subtasks to authenticated;

-- Políticas para `projects`
drop policy if exists "Users can view own projects" on public.projects;
create policy "Users can view own projects"
  on public.projects
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own projects" on public.projects;
create policy "Users can insert own projects"
  on public.projects
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own projects" on public.projects;
create policy "Users can update own projects"
  on public.projects
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own projects" on public.projects;
create policy "Users can delete own projects"
  on public.projects
  for delete
  using (auth.uid() = user_id);

-- Políticas para `subtasks`
drop policy if exists "Users can view own subtasks" on public.subtasks;
create policy "Users can view own subtasks"
  on public.subtasks
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own subtasks" on public.subtasks;
create policy "Users can insert own subtasks"
  on public.subtasks
  for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update own subtasks" on public.subtasks;
create policy "Users can update own subtasks"
  on public.subtasks
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own subtasks" on public.subtasks;
create policy "Users can delete own subtasks"
  on public.subtasks
  for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 4. Sincronización en Tiempo Real (Supabase Realtime)
-- ----------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'projects'
  ) then
    alter publication supabase_realtime add table public.projects;
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'subtasks'
  ) then
    alter publication supabase_realtime add table public.subtasks;
  end if;
end $$;
