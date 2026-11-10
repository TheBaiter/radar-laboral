-- Preserve the criteria that produced each manual provider run.
alter table public.source_runs
  add column if not exists criteria jsonb not null default '{}'::jsonb;

alter table public.source_runs
  add column if not exists profile_id uuid references public.search_profiles(id) on delete set null;
