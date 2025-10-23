-- Enable pgcrypto for gen_random_uuid()
create extension if not exists pgcrypto;

-- Tools table and related per PRD (subset for MVP)
create table if not exists public.tools (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  tool_name text not null,
  tool_description text not null default '',
  tool_code text not null,
  tool_spec jsonb not null default '{}'::jsonb,
  usage_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1,
  constraint unique_user_tool unique (user_id, tool_name)
);

-- Basic logs table for future realtime
create table if not exists public.logs (
  id uuid primary key default gen_random_uuid(),
  sandbox_id uuid,
  task_id uuid,
  log_level text not null default 'info',
  message text not null,
  metadata jsonb,
  created_at timestamptz not null default now()
);

-- Minimal tasks table
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  sandbox_id uuid,
  user_id uuid,
  description text not null,
  status text not null default 'pending',
  result jsonb,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  token_usage integer
);

-- Sandboxes table
create table if not exists public.sandboxes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  e2b_sandbox_id text,
  status text not null default 'creating',
  created_at timestamptz not null default now(),
  terminated_at timestamptz,
  config jsonb
);

-- Basic updated_at trigger
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger tools_updated_at
before update on public.tools
for each row execute function public.set_updated_at();
