-- Keep legacy evaluation columns for data safety, but stop the catalog from
-- populating or rendering personal scoring data.
alter table public.jobs
  alter column match_score drop default,
  alter column match_score drop not null;

comment on column public.jobs.match_score is
  'Legacy compatibility only; Radar Laboral does not calculate or render personal scores.';

comment on column public.jobs.evaluation is
  'Legacy compatibility only; personal evaluation is owned by ChatGPT outside Radar Laboral.';

comment on table public.search_profiles is
  'Legacy compatibility only; the catalog accepts technical CLI query parameters and does not persist a personal profile.';

comment on table public.applications is
  'Legacy compatibility only; candidature tracking is outside Radar Laboral.';
