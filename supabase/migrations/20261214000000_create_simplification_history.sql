-- Simplification History Table with Row Level Security
-- Users can only read, insert, and delete their own saved simplifications.

create table if not exists public.simplification_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  original_text text not null,
  level text not null default 'Simple',
  result jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.simplification_history enable row level security;

create index if not exists idx_simplification_history_user_time
  on public.simplification_history (user_id, created_at desc);

create policy "Users can view own simplification history"
  on public.simplification_history for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own simplification history"
  on public.simplification_history for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can delete own simplification history"
  on public.simplification_history for delete
  to authenticated
  using (auth.uid() = user_id);
