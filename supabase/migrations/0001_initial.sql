create extension if not exists pgcrypto;

create table if not exists public.sources (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  endpoint text not null,
  enabled boolean not null default true,
  frequency_minutes integer not null default 1440 check (frequency_minutes > 0),
  last_run_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  normalized_name text not null unique,
  website_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies(id) on delete set null,
  source text not null,
  source_label text not null,
  external_id text not null,
  title text not null,
  company_name text not null,
  location_text text not null default 'No informado',
  work_mode text not null default 'No informado' check (work_mode in ('Remoto', 'Híbrido', 'Presencial', 'No informado')),
  salary_text text,
  salary_min numeric,
  salary_max numeric,
  salary_currency text,
  salary_period text,
  canonical_url text not null,
  original_url text not null,
  description_text text not null default '',
  tags text[] not null default '{}',
  published_at timestamptz,
  discovered_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  is_active boolean not null default true,
  match_score smallint not null default 0 check (match_score between 0 and 100),
  is_new boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source, external_id),
  unique (canonical_url)
);

create table if not exists public.job_sources (
  job_id uuid not null references public.jobs(id) on delete cascade,
  source_id uuid not null references public.sources(id) on delete cascade,
  external_id text not null,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  primary key (job_id, source_id),
  unique (source_id, external_id)
);

create table if not exists public.job_raw_data (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  source_id uuid references public.sources(id) on delete set null,
  payload jsonb not null,
  captured_at timestamptz not null default now()
);

create table if not exists public.source_runs (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.sources(id) on delete cascade,
  status text not null check (status in ('running', 'completed', 'failed', 'rate_limited')),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  fetched_count integer not null default 0,
  inserted_count integer not null default 0,
  updated_count integer not null default 0,
  error_count integer not null default 0,
  error_message text
);

create table if not exists public.search_profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  keywords text[] not null default '{}',
  technologies text[] not null default '{}',
  locations text[] not null default '{}',
  work_modes text[] not null default '{}',
  experience_level text,
  salary_min numeric,
  salary_currency text,
  excluded_terms text[] not null default '{}',
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_jobs (
  job_id uuid primary key references public.jobs(id) on delete cascade,
  status text not null check (status in ('saved', 'discarded', 'applied')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  status text not null default 'planned' check (status in ('planned', 'applied', 'screening', 'interview', 'offer', 'rejected', 'withdrawn')),
  applied_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists jobs_published_at_idx on public.jobs (published_at desc);
create index if not exists jobs_source_idx on public.jobs (source);
create index if not exists jobs_active_idx on public.jobs (is_active);
create index if not exists source_runs_started_at_idx on public.source_runs (started_at desc);

alter table public.sources enable row level security;
alter table public.companies enable row level security;
alter table public.jobs enable row level security;
alter table public.job_sources enable row level security;
alter table public.job_raw_data enable row level security;
alter table public.source_runs enable row level security;
alter table public.search_profiles enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.applications enable row level security;

-- The local one-user app reads through the server with the service role key.
-- No public policies are created until authentication and ownership are defined.
