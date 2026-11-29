-- Simplifier Metadata Database Schema
-- Zero-retention telemetry: logs request metrics only, never stores submitted or output text.

create table if not exists public.usage_events (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  char_count int not null,
  status text not null,       -- 'success' | 'failed'
  error_code text,            -- 'TIMEOUT', 'RATE_LIMITED', 'UNSUPPORTED_LANGUAGE', etc.
  latency_ms int,
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table public.usage_events enable row level security;

-- Index for efficient rate-limit querying by user and creation timestamp
create index if not exists idx_usage_events_user_time 
  on public.usage_events (user_id, created_at desc);

-- RLS Policies:
-- 1. Users can select only their own telemetry records
create policy "Users can view own usage events"
  on public.usage_events for select
  to authenticated
  using (auth.uid() = user_id);

-- 2. Inserts are restricted to service_role (Edge Functions)
create policy "Service role can insert usage events"
  on public.usage_events for insert
  to service_role
  with check (true);
