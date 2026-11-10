-- Keep each provider's original link when multiple sources share one canonical job.
alter table public.job_sources
  add column if not exists source_url text;
