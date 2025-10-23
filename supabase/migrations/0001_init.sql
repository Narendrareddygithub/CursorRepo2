-- Tools
create table if not exists tools (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  tool_name text not null,
  tool_description text not null,
  tool_code text not null,
  tool_spec jsonb not null,
  usage_count integer not null default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  version integer not null default 1,
  unique(user_id, tool_name)
);

-- Tool versions
create table if not exists tool_versions (
  id uuid primary key default gen_random_uuid(),
  tool_id uuid references tools(id) on delete cascade,
  tool_code text not null,
  version integer not null,
  created_at timestamp with time zone default now()
);

-- Sandboxes
create table if not exists sandboxes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  e2b_sandbox_id text,
  status text not null,
  created_at timestamp with time zone default now(),
  terminated_at timestamp with time zone,
  config jsonb not null default '{}'::jsonb
);

-- Tasks
create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  sandbox_id uuid references sandboxes(id) on delete cascade,
  user_id uuid,
  description text not null,
  status text not null,
  result jsonb,
  created_at timestamp with time zone default now(),
  completed_at timestamp with time zone,
  token_usage integer
);

-- Logs
create table if not exists logs (
  id uuid primary key default gen_random_uuid(),
  sandbox_id uuid references sandboxes(id) on delete cascade,
  task_id uuid references tasks(id) on delete set null,
  log_level text not null,
  message text not null,
  metadata jsonb,
  created_at timestamp with time zone default now()
);
